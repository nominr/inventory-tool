/**
 * @file dbConnect.js
 * This file establishes a connection to the MongoDB database using Mongoose.
 * It exports a function that connects to the database and logs the connection status.
 */

const mongoose = require('mongoose');

/**
 * @function dbConnect
 * @description Connects to the MongoDB database using Mongoose.
 */
const dbConnect = async () => {
    try {
        const connect = await mongoose.connect(process.env.CONNECTION_STRING);
        console.log(`Database connected. Host: ${connect.connection.host}.`);
    } catch (error) {
        console.error('MongoDB connection failed:', error);
        process.exit(1);
    }
}

module.exports = dbConnect;