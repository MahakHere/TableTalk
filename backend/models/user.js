const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({ //mongoose.schema() is a constructor
    name:{
        type:String,
        required:true,
        trim:true
    },

    email:{
        type:String,
        required:true,
        unique:true,
        lowercase:true,
        trim:true
    },

    password:{
        type:String,
        required:true,
    },

    dateOfBirth:{
        type:Date,
        required:true
    },

    personalMeetingID:{
        type:String,
        unique:true,
        sparse:true
    },

    emailVerified:{
        type:Boolean,
        default:false
    }}, {timestamps:true})

const User = mongoose.model("User", userSchema) //mongoose.model() is a method.

module.exports = User