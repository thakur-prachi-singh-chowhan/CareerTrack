const mongoose = require("mongoose");

const applicationSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        company: {
            type: String,
            required: true,
            trim: true,
            minlength: 1,
            maxlength: 100
        },

        role: {
            type: String,
            required: true,
            trim: true,
            minlength: 1,
            maxlength: 100
        },

        location: {
            type: String,
            trim: true,
            maxlength: 100,
            default: "Not specified"
        },

        applicationDate: {
            type: Date,
            default: Date.now
        },

        deadline: {
            type: Date
        },

        status: {
            type: String,
            enum: [
                "Applied",
                "Interview",
                "Selected",
                "Rejected",
                "Offer"
            ],
            default: "Applied"
        },

        notes: {
            type: String,
            trim: true,
            maxlength: 1000,
            default: ""
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("Application", applicationSchema);