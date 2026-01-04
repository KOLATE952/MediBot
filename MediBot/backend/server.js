const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();
global.DOMMatrix = require("canvas").DOMMatrix;


const app = express();

// Middleware
app.use(cors({
  origin: 'http://localhost:3000', // React frontend URL
  credentials: true,
}));
app.use(express.json());
app.use('/uploads', express.static('uploads'));

// MongoDB Connection
mongoose.connect(process.env.MONGO_URI) // no extra options
  .then(() => console.log("✅ MongoDB connected"))
  .catch(err => {
    console.error("❌ MongoDB connection error:", err);
    process.exit(1); // stop server if DB not connected
  });

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/medigen', require('./routes/medigen'));
app.use('/api/carechat', require('./routes/carechat'));
app.use('/api/diagnovision', require('./routes/diagnovision'));

// Test Route
app.get('/', (req, res) => res.send('MediBot Backend Running'));

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
