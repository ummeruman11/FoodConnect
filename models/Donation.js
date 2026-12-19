const mongoose = require("mongoose");

const donationSchema = new mongoose.Schema({

    foodName: {
        type: String,
        required: true
    },

    quantity: {
        type: String,
        required: true
    },

    location: {
        type: String,
        required: true
    },

    availableUntil: {
        type: String,
        required: true
    },

    description: {
        type: String,
        required: true
    },

    status: {
        type: String,
        default: "Available"
    },

    requestedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        default: null
    },

    requestedAt: {
        type: Date,
        default: null
    }

});

const Donation = mongoose.model("Donation", donationSchema);

module.exports = Donation;