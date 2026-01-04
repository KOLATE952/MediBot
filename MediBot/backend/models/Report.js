const mongoose = require('mongoose');

const ReportSchema = new mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    filename: String,
    summary: String,
}, { timestamps: true });

module.exports = mongoose.model('Report', ReportSchema);
