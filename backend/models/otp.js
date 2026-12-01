const mongoose = require("mongoose")

const otpSchema = new mongoose.Schema({
    email:{
        type:String,
        required:true,
        unique:true,
        lowercase:true,
        trim:true
    },

    otpHash:{
        type:String,
        required:true
    },

    expiresAt:{
        type:Date,
        required:true
    },

    attempts:{
        type:Number,
        default:0
    },

    verifiedAt:{
        type:Date,
        default:null
    }
})

//TTL(Time To live) Index: concept
otpSchema.index(
    {expiresAt:1}, //arraning index in asceding order(earliest to latest)
    {expireAfterSeconds:0}
)

const Otp = mongoose.model("Otp", otpSchema)

module.exports = Otp;