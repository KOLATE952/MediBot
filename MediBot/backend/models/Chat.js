const mongoose = require('mongoose');

const ChatSchema = new mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    message: String,
    response: String,
}, { timestamps: true });

module.exports = mongoose.model('Chat', ChatSchema);
