const express = require("express")
const User = require("../models/user")

const router = express.Router()
const crypto = require("crypto")
const bcrypt = require("bcryptjs")
const Otp = require("../models/otp")
const sendOTPEmail = require("../utils/sendEmail")

router.post("/auth/check-email", async(req, res)=>{
    try{
        const {email} = req.body

        //if email is not recieved send an error response
        if(!email){
            return res.status(400).json({
                success:false,
                message: "Email is required"
            })
        }

        const existingUser = await User.findOne({email: email.trim().toLowerCase()})

        //if user exists then -> ask to login
        if(existingUser){
            return res.status(409).json({
                success:false,
                message:"user already exists: please login"
            })
        }

        //now if user does not exist -> proceed with otp verification

        //generate the random number using crypto(builtin nodejs module)
        const otp = crypto.randomInt(100000, 1000000).toString()

        //hashing the generated otp using bcrypt(hashs the password)
        const otpHash = await bcrypt.hash(otp, 10)//10 is saltRounds

        //expiry time
        const expiresAt = new Date(Date.now() + 5*60*1000)

        //store the otp in mongodb database
        await Otp.findOneAndUpdate({email:email}, 
            {otpHash:otpHash, expiresAt:expiresAt, attempts:0}, 
            {upsert:true, new:true, runValidators:true})
        
        await sendOTPEmail(email.trim().toLowerCase(), otp)

        return res.status(200).json({
            success: true,
            message: "OTP sent successfully. Please check your email."
        });   
    }catch(err){
        console.log("error")
        res.status(500).json({
            success:false,
            message:"Internal server error"
        })
    }
})

//route to check whether otp is correct or not
router.post("/auth/verify-otp", async(req, res)=>{
    try{
        const {enteredOTP, email} = req.body

        //validate the input
        if(typeof(email) != "string" || typeof(enteredOTP) != "string" || !/^\d{6}$/.test(enteredOTP)){
            return res.status(400).json({
                sucsess:false,
                message:"Type of input is not valid"
            })
        }

        //find the hashed otp in the database using email
        const otpRecord = await Otp.findOne({email:email})

        if(!otpRecord){
            return res.status(400).json({
                success:false,
                message:"OTP not found or expired"
            })
        }

        //check expiry
        if(otpRecord.expiresAt.getTime() <= Date.now()){
            return res.status(400).json({
                success:false,
                message:"OTP has expired.Try again by resending the otp"
            })
        }

        //number of incorrect attempts
        if(otpRecord.attempts >= 5){
            return res.status(429).json({
                success:false,
                message:"TOO many attempts.Try again by resending the otp."
            })
        }

        //match entered otp with hashed otp
        const isMatch = await bcrypt.compare(enteredOTP, otpRecord.otpHash)

        //did not matched
        if(!isMatch){
            await Otp.updateOne(
                {_id:otpRecord._id}, 
                {$inc:{attempts:1}}
            )

            return res.status(400).json({
                success:false,
                message:"OTP did not match.Please try again."
            })
        }

        otpRecord.verifiedAt = new Date();

        // Allow 10 minutes to complete signup
        otpRecord.expiresAt = new Date(Date.now() + 10 * 60 * 1000);

        await otpRecord.save();

        //matched
        return res.status(200).json({
            success:true,
            message:"OTP successfully matched."
        })

    }catch(error){
        console.log("OTP Verification error: ", error)
        return res.status(500).json({
            success:false,
            message:"Internal server error"
        })
    }
    
})

module.exports = router