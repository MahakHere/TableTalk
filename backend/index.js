const cors = require("cors");
require("dotenv").config(); //config() is a method in dotenv it reads the .env file and load its variables into process.env
const express = require("express");
const app = express();

const connectDB = require("./config/db") 
const authRoute = require("./routes/authRoute")

//middleware
app.use(cors());
app.use(express.json()); //allws the backend to read json request bodies

//basic route
app.get("/", (req,res)=>{
    res.send("TableTalk Backend is running");
})

//health check api
app.get("/api/health", (req, res)=>{
    res.json({
        success: true,
        message: "TableTalk backend is working!"
    })
})

//authentication Route
app.use("/api", authRoute)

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


