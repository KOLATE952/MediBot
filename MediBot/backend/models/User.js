const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
    name: String,
    email: { type: String, unique: true },
    password: String, // hashed password
    role: { type: String, default: 'patient' } // patient/admin/doctor
}, { timestamps: true });

module.exports = mongoose.model('User', UserSchema);
