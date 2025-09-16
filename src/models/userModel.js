/**
 * @file userModel.js
 * @description This file contains the Mongoose schema for the User model, defining the structure of user documents in the MongoDB database.
 */

const mongoose = require('mongoose');

/**
 * @typedef {Object} User
 * @property {String} username - The unique username of the user.
 * @property {String} name - The full name of the user.
 * @property {String} email - The unique email address of the user.
 * @property {String} password - The hashed password of the user.
 * @property {String} role - The role of the user (e.g., barista, manager, admin).
 */
const userSchema = new mongoose.Schema({
    username: {
        type: String,
        required: true,
        unique: true,
        trim: true, 
    },
    name: {
        type: String,
        required: true,
        trim: true, 
    },
    email: {
        type: String,
        required: true,
        unique: true,
        trim: true,
        lowercase: true,
    },
    password: {
        type: String,
        required: true,
        minlength: 6,
        select: false, // Exclude password from queries by default
    },
    role: {
        type: String,
        required: true,
        enum: ['barista', 'manager', 'admin'], 
        // default: 'barista', // Default role is user
    },
}, {
    timestamps: true, // Automatically manage createdAt and updatedAt fields
});

module.exports = mongoose.model('User', userSchema);