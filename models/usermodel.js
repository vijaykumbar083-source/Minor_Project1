const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({

    firstName: {
        type: String,
        required: true
    },

    lastName: {
        type: String,
        required: false
    },

    email: {
        type: String,
        required: true,
        unique: true
    },

    password: {
        type: String,
        required: true
    },

    userType: {
        type: String,
        required: true,
        enum: ["user", "recruiter"]
    },

    resetPasswordToken: {
        type: String,
        default: null
    },

    resetPasswordExpires: {
        type: Date,
        default: null
    },

    isEmailVerified: {
        type: Boolean,
         default: false
    },

    emailVerificationOTP: {
        type: String,
        default: null
    },

    emailVerificationExpires: {
        type: Date,
        default: null   
    },

});

module.exports = mongoose.model("User", userSchema);