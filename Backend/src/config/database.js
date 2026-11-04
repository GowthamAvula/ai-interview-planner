const mongoose = require('mongoose');
require('dotenv').config();

async function connectDB() {
    try {
        const uri = process.env.MONGO_URI || process.env.MONGOO_URI;
        if (!uri) {
            throw new Error("MONGO_URI is not defined in environment variables");
        }
        await mongoose.connect(uri);
        console.log('Connected to MongoDB');
    } catch (error) {
        console.error('Error connecting to MongoDB:', error.message || error);
    }       
}

module.exports = connectDB;
