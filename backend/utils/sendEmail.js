const nodemailer = require("nodemailer")

//create the transporter
const transporter = nodemailer.createTransport({
    service:"gmail",

    auth:{
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS
    }
})

//function to send otp as email
const sendOTPEmail = async(email, otp)=>{
    await transporter.sendMail({
        from:`"TABLEtalk" <${process.env.SMTP_USER}>`,
        to: email,
        subject:"TABLEtalk email verification",
        text: `Your OTP(One time password) is ${otp}.This is only valid for 5 Minutes.`,
        html:`<h2>Welcome to TABLEtalk!</h2>
        <p>Your email verification code is:</p>
        <h1>${otp}</h1>
        <p>This otp is only valid for 5mins.</p>
        <p>please do not share it with anyone.</p>
        `
    })

    console.log("Email send successfully")
}

module.exports = sendOTPEmail