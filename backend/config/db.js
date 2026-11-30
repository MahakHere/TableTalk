const mongoose = require("mongoose")

const connectDB = async () =>{
    try{
        console.log("Connecting to mongoDB:))")
        await mongoose.connect(process.env.MONGO_URI)
        console.log("Connection successful:)")
    }catch(err){
        console.log(err.message)
        throw err
    }
}

module.exports = connectDB