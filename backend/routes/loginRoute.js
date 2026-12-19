const express = require("express")
const router = express.Router()

const User = require("../models/user")

const bcrypt = require("bcryptjs")
const jwt = require("jsonwebtoken")

router.post("/login", async (req, res) => {

    data = req.body

    //find the user
    const user = await User.findOne({ email: data.email })

    //if user does not exist throw an error
    if (!user) {
        return res.status(401).json({
            success: false,
            message: "User not found, signup instead."
        })
    }

    //compare the passwords
    const isMatch = await bcrypt.compare(data.password, user.password)

    //if the passwords does not match.
    if (!isMatch) {
        return res.status(401).json({
            success: false,
            message: "Invalid Password."
        })
    }

    //passwords are matching generate the JWT Tokens(json web tokens). JWT has three parts header, payload(these are encoded not encrypted-> so never store sensitive information inside it.), signature(ensure that the token has not been modified).
    const token = jwt.sign(
        { sub: user._id },
        process.env.JWT_SECRET,
        { expiresIn: "1d", algorithm: "HS256" }) //jwt are digitally signed tokens.


    //send this token to the fronted in the form of cookie.
    res.cookie("token", token, {
        httpOnly: true, //browser can the cookie to backend but js running the webpage cannot access it.
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: 24 * 60 * 60 * 1000
    })

    res.status(200).json({
        success:true,
        message:"Logged In successfully"
    })
})

module.exports = router