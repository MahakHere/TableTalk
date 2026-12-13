const nodemailer = require("nodemailer")

//create a transporter
const transporter = nodemailer.createTransport({
    service:"gmail",
    auth:{
        user:process.env.SMTP_USER,
        pass:process.env.SMTP_PASS
    }
})

async function meetingInvite(hostEmail, email, meeting){
    return await transporter.sendMail({
        from:`TableTalk <${process.env.SMTP_USER}>`,
        replyTo:hostEmail,
        to:email,
        subject:`Meeting Invitation: ${meeting.topic}`,
        html:`
        <h3>You are invited to Join meeting on ${meeting.topic}</h3>
        <p><b>Date:</b> ${meeting.date}</p>
        <p><b>Time:</b> ${meeting.time}</p>
        <p><b>Link:</b> <a href=${meeting.meetingLink}>Join Meeting</a></p>`
    })
}
module.exports =  meetingInvite