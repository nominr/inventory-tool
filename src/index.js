/**
 * @file index.js
 * @description This file is the entry point of the application, setting up the server, connecting to the database, and defining the routes.
 */

const express = require('express');
const dotenv = require('dotenv').config();
const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const inventoryRoutes = require('./routes/inventoryRoutes');
const cors = require('cors');

// Database connection
const dbConnect = require('./config/dbConnect');
dbConnect();

// Middleware
const app = express();
app.use(cors({ origin: CORS_ORIGIN || '*' }));
app.use(express.json());

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/inventory", inventoryRoutes);

// To start the server
const PORT = process.env.PORT;
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});