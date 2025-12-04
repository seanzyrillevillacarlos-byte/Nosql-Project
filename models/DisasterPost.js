const mongoose = require('mongoose');
const crypto = require('crypto');

const disasterPostSchema = new mongoose.Schema({
    postID: {
        type: String,
        required: true,
        unique: true,
        index: true,
        default: () => crypto.randomUUID()
    },
    createdBy: {
        type: String,
        required: true,
        trim: true
    },
    disasterType: {
        type: String,
        required: true,
        trim: true
    },
    disasterLocation: {
        type: String,
        required: true,
        trim: true
    },
    disasterNote: {
        type: String,
        trim: true
    },
    disasterImage: {
        type: String,
        trim: true
    },
    archiveStatus: {
        type: Boolean,
        default: false
    }
});

module.exports = mongoose.model('DisasterPost', disasterPostSchema);
