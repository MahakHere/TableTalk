const cors = require("cors");
require("dotenv").config(); //config() is a method in dotenv it reads the .env file and load its variables into process.env
const express = require("express");
const app = express(); //till now app was handling our http requests and routes.

const connectDB = require("./config/db")
const authRoute = require("./routes/authRoute")
const meetingRoute = require("./routes/meetingRoute")
const loginRoute = require("./routes/loginRoute")
const cookieParser = require("cookie-parser") //so that backend can read the cookies send by browser.

const http = require("http")
const { Server } = require("socket.io")

//create a http server
const server = http.createServer(app)

//attach socket IO to server
const io = new Server(server, {
    cors: {
        origin: "http://localhost:5173",
        credentials: true
    }
})

//middleware
app.use(cors({
    origin: "http://localhost:5173",
    credentials: true
}));
app.use(express.json()); //allws the backend to read json request bodies
app.use(cookieParser())

//basic routes
app.get("/", (req, res) => {
    res.send("TableTalk Backend is running");
})

app.get("/api/health", (req, res) => {
    res.json({
        success: true,
        message: "TableTalk backend is working!"
    })
})

//authentication Route
app.use("/api/auth", authRoute)

//login route
app.use("/api", loginRoute)

//meeting routes
app.use("/api/meetings", meetingRoute)

//Listening for a new Connection.
io.on("connection", (socket) => { //.on() is a event listener bascially "connection" is event so on occurence of this event execute this callback function.
    console.log("User Connected:", socket.id)

    //on connecting join to a room with a meetingID sent by frontend.
    var meetingIDVal
    socket.on("join-meeting", (meetingID) => {

        meetingIDVal = meetingID

        socket.join(meetingID)

        socket.to(meetingID).emit("user-joined", socket.id)

        const existingUsers = [
            ...io.sockets.adapter.rooms.get(meetingID)
        ].filter(id => id !== socket.id);

        // Send existing participants' IDs to the new participant
        io.to(socket.id).emit("existing-users", existingUsers);
    })

    socket.on("sdp-offer", ({ offer, to }) => {
        socket.to(to).emit("recieve-offer",
            { offer, from: socket.id })
    })

    socket.on("sdp-answer", ({ answer, to }) => {
        console.log("Answer Recieved from:", socket.id)

        io.to(to).emit("recieve-answer", { answer, from: socket.id })
    })

    socket.on("send-ice-candidate", ({ candidate, to }) => {
        io.to(to).emit("recieve-ice-candidate", { candidate, from: socket.id })
    })

    socket.on("disconnect", () => {
        console.log("User disconnected", socket.id)

        //send disconnected notification to every one in the meeting Room.
        if (meetingIDVal) {
            socket.to(meetingIDVal).emit("user-disconnected", socket.id)
        }
        console.log(meetingIDVal)
    })

    socket.on("mic-status-changed", (micOn) => {

        console.log("Mic status recieved:", micOn)
        if (meetingIDVal) {
            console.log("SENDING..")
            io.to(meetingIDVal).emit("recieve-mic-status", { micOn, from: socket.id })
        }

        console.log("Room members:", io.sockets.adapter.rooms.get(meetingIDVal));
    })

    socket.on("send-updated-mic-status", ({ micOn, to }) => {
        io.to(to).emit("recieve-mic-status", {
            micOn,
            from: socket.id
        });
    });

    socket.on("send-message", (message)=>{
        io.to(meetingIDVal).emit("recieve-message", {message, from:socket.id})
    })

})

//starting the server
const PORT = process.env.PORT || 8080

async function startServer() {
    try {
        await connectDB();

        server.listen(PORT, () => {
            console.log(`TableTalk server is running on port ${PORT}`)
        })
    } catch (err) {
        console.log("Unable to start the server:", err.message)
        process.exit(1)
    }
}

startServer()


