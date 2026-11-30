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

module.exports = router