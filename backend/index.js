const cors = require("cors");
require("dotenv").config(); //config() is a method in dotenv it reads the .env file and load its variables into process.env
const express = require("express");
const app = express();

const connectDB = require("./config/db") 
const authRoute = require("./routes/authRoute")
const meetingRoute = require("./routes/meetingRoute")
const cookieParser = require("cookie-parser") //so that backend can read the cookies send by browser.

//middleware
app.use(cors({
    origin:"http://localhost:5173",
    credentials:true
}));
app.use(express.json()); //allws the backend to read json request bodies
app.use(cookieParser())

//basic routes
app.get("/", (req,res)=>{
    res.send("TableTalk Backend is running");
})

app.get("/api/health", (req, res)=>{
    res.json({
        success: true,
        message: "TableTalk backend is working!"
    })
})

//authentication Route
app.use("/api/auth", authRoute)

//meeting routes
app.use("/api/meetings", meetingRoute)

//starting the server
const PORT = process.env.PORT || 8080

async function startServer(){
    try{
        await connectDB();

        app.listen(PORT, ()=>{
            console.log(`TableTalk server is running on port ${PORT}`)
        })
    }catch(err){
        console.log("Unable to start the server:", err.message)
        process.exit(1)
    }  
}

startServer()


