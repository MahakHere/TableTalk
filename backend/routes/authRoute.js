const express = require("express")
const User = require("../models/user")//user model
const Otp = require("../models/otp")//otp model

const router = express.Router()
const crypto = require("crypto")
const bcrypt = require("bcryptjs")//for hashing
const jwt = require("jsonwebtoken")

const sendOTPEmail = require("../utils/sendEmail")//email sending logic

const authMiddleware = require("../middlewares/authMiddleware")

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
                message:"Account already exists, try logging in."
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

router.post("/auth/complete-signup", async(req, res)=>{
    const {email, name, dateOfBirth, password} = req.body

    //validate the input
    if(typeof(email) !== "string" || 
       typeof(name) !== "string" ||
       typeof(dateOfBirth) !== "string" ||
       typeof(password) !== "string" || password.length<8){
        return res.status(400).json({
            success:false,
            message:"Invaild credentails, please try again."
        })
    }

    //validate dob
    const dob = new Date(dateOfBirth)

    if(dob.getTime() > Date.now()){
        return res.status(400).json({
            success:false,
            message:"Invalid Date of Birth, Please try again."
        })
    }

    //check whether the user already exists or not
    const existingUser = await User.findOne({email:email})

    if(existingUser){
        return res.status(409).json({
            success:false,
            message:"Account already exists, Please login."
        })
    }

    //check whether the email is verified
    const otpRecord = await Otp.findOne({
        email:email
    })

    if(!otpRecord || !otpRecord.verifiedAt){
        return res.status(403).json({
            success:false,
            message:"Please verify your email first."
        })
    }
    
    //check signup completion expiry
    if(otpRecord.expiresAt.getTime() <= Date.now()){
        return res.status().json({
            success:false,
            message:"Signup session expired, Please verify your email again."
        })
    }

    //hash the password
    const hashedPassword = await bcrypt.hash(password, 12)//12 is the number of hash rounds

    //create the user
    const newUser = await User.create({
        name:name,
        email:email,
        password:hashedPassword,
        dateOfBirth:dob
    })

    //generate JWT
    const token = jwt.sign(
        {sub: newUser._id.toString()},
        process.env.JWT_SECRET,
        {expiresIn: "1h"}
    )

    //send jwt in response to browser using httpOnly cookie!
    res.cookie("token", token, {
        httpOnly:true,
        secure:process.env.NODE_ENV === "production",
        sameSite:"lax",
        maxAge:60*60*1000,
        path:"/"
    })


    //consume the otpRecord
    await Otp.deleteOne({
        _id:otpRecord._id
    })

    return res.status(200).json({
        success:true,
        message:"Account Successfully created!!"
    })

})

router.get("/auth/me", authMiddleware, async(req,res)=>{ //authMiddleware verifies the JWT token and this route finds the user.

    try{
    //find the user
        const user = await User.findOne({_id:req.userId})

        //if user is not found return the error
        if(!user){
            return res.status(401).json({
                success:false,
                message:"User NOT found.Login again"
            })
        }

        //return user details if user is found
        return res.status(200).json({
            success:true,
            user:{
                id:user._id,
                name:user.name,
                email:user.email,
                dateOfBirth:user.dateOfBirth
            }
        })

    }catch(error){
        return res.status(500).json({
            success:false,
            message:"Unable to fetch user details. Try again!"
        })
    }
})

module.exports = router