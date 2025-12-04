const mongoose = require('mongoose');
const crypto = require('crypto');

const adminSchema = new mongoose.Schema({
    adminID: {
        type: String,
        required: true,
        unique: true,
        index: true,
        default: () => crypto.randomUUID()
    },
    adminName: {
        type: String,
        required: true,
        trim: true
    },
    password: {
        type: String,
        required: true,
        minlength: 6
    }
});

module.exports = mongoose.model('Admin', adminSchema);
