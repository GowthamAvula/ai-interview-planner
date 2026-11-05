const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../../.env') });
require('dotenv').config(); // Fallback to current working directory

const mongoose = require('mongoose');

async function connectDB() {
    try {
        const uri = process.env.MONGO_URI || process.env.MONGOO_URI;
        if (!uri) {
            throw new Error("MONGO_URI is not defined in environment variables. Check your .env file in Backend/.env");
        }
        await mongoose.connect(uri);
        console.log('Connected to MongoDB');
    } catch (error) {
        console.error('Error connecting to MongoDB:', error.message || error);
    }       
}

module.exports = connectDB;
