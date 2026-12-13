const mongoose = require("mongoose")

const meetingSchema = new mongoose.Schema({
    //basic meeting details
    topic:{
        type:String,
        required:true
    },

    description:{
        type:String
    },

    date:{
        type:Date,
        required:true
    },
    
    time:{
        type:String,
        required:true
    },

    //invited participants
    invitees:[{
        type:String
    }],

    //meeting ID preference
    meetingIDType:{
        type:String,
        enum:["personal", "automatic"],
        default:"automatic"
    },

    meetingID:{
        type:String,
        required:true,
        unique:true
    },

    //participant permissions
    options:{
        allowBeforeHost:{
            type:Boolean,
            default:false
        },

        muteOnEntry:{
            type:Boolean,
            default:false
        },

        microphoneAccess:{
            type:Boolean,
            default:false
        },

        cameraAccess:{
            type:Boolean,
            default:false
        },

        screenSharing:{
            type:Boolean,
            default:false
        }
    },

    //meeting security
    security:{
        passcode:{
            type:String
        },

        waitingRoom:{
            type:Boolean,
            default:false
        }
    },

    host:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"User",
        required:true
    }
}, {timestamps:true}) //this automatically adds updatedAt and createdAt.

const Meeting = mongoose.model("Meeting", meetingSchema)

module.exports = Meeting