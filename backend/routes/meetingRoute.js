const express = require("express")
const router = express.Router()

const crypto = require("crypto")

const authMiddleware = require("../middlewares/authMiddleware")
const Meeting = require("../models/meeting")
const User = require("../models/user")
const meetingInvite = require("../utils/meetingInvite")

function generateMeetingID() {
    return crypto.randomBytes(4).toString("hex").toUpperCase()
}

router.post("/schedule", authMiddleware, async (req, res) => {
    try {

        //get details from frontend
        const { topic, description, date, time, invitees, meetingIDpref, options, security, } = req.body

        //basic validation:topic, date, time
        if (!topic || !date || !time) {
            return res.status(400).json({
                success: false,
                message: "Topic, Date and Time are required."
            })
        }

        const meetingTime = new Date(`${date}T${time}`) //check if date and time are valid.

        if (Number.isNaN(meetingTime.getTime())) {
            res.status(400).json({
                success: false,
                message: "Invalid Date or Time."
            })
        }

        if (meetingTime <= new Date()) {  //check if date and time are in future.
            res.status(400).json({
                success: false,
                message: "Date and Time must be  in future."
            })
        }

        //basic validation:invitees



        //basic validation:meetingID
        if (!["personal", "automatic"].includes(meetingIDpref)) {
            return res.status(400).json({
                success: false,
                message: "Invalid Meeting ID Type."
            })
        }

        //find logged-in user
        const host = await User.findOne({ _id: req.userId })

        if (!host) {
            return res.status(400).json({
                success: false,
                message: "User cannot be found."
            })
        }

        //gettingHostEmail
        const hostEmail = host.email
        console.log(hostEmail)

        //create or retrieve meeting ID
        let meetingID;

        if (meetingIDpref === "personal") {

            if (!host.personalMeetingID) {
                host.personalMeetingID = generateMeetingID()
                await host.save()
            }

            meetingID = host.personalMeetingID

        } else {

            meetingID = generateMeetingID()

        }

        //generate the meeting link
        const meetingLink = `${process.env.FRONTEND_URL}/meetings/${meetingID}`

        //save the meeting in mongodb
        const newMeeting = await Meeting.create({
            topic,
            description,
            date,
            time,
            invitees,
            meetingIDType: meetingIDpref,
            meetingID,
            options,
            security,
            host: req.userId
        })

        //send email invitations
        const emailResults = await Promise.allSettled(
            invitees.map((email) => {
                return meetingInvite(hostEmail, email, {
                    topic, date, time, meetingLink
                })
            })
        )

        console.log("Invitations send.")

        //identify successfull and failed emails
        const sentEmails = [];
        const failedEmails = [];

        emailResults.forEach((result, index) => {
            if (result.status === "fulfilled") {
                sentEmails.push(invitees[index]);
            } else {
                failedEmails.push(invitees[index]);
                console.log(
                    `Email failed for ${invitees[index]}:`,
                    result.reason
                );
            }
        });

        //send response to frontend
        return res.status(200).json({
            success: true,
            message: "Meeting Scheduled Successfullyy",
            meeting: {
                id: newMeeting._id,
                topic: newMeeting.topic,
                meetingID: newMeeting.meetingID,
                meetingLink
            },
            emails: {
                sent: sentEmails,
                failed: failedEmails
            }
        })

    } catch (error) {
        console.log("Schedule meeting error:", error)
    }

})

router.get("/upcomings", authMiddleware, async (req, res) => {
    try {
        const host = req.userId

        if(!host){
            return res.status(400).json({
                success:false,
                message:"Cannot find User."
            })
        }

        const meetings = await Meeting.find({
            host
        })

        console.log(meetings)

        const now = new Date()
        console.log(now)

        const upcomingMeetings = meetings.filter((meeting) => {
            const meetingDateTime = new Date(`${meeting.date.toISOString().split("T")[0]}T${meeting.time}`)

            return meetingDateTime > now
        })

        console.log(upcomingMeetings)

        return res.status(200).json({
            success: true,
            message:"Upcoming Meetings Successfully found",
            upcomingMeetings
        })
    } catch(err){
        console.log("Error Occured:", err)

        return res.status(500).json({
            success:false,
            message:"Internal server Error"
        })
    }
})

module.exports = router

