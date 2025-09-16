/**
 * @file authController.js
 * @description This file contains the authentication controller for user registration, login, and logout functionalities.
 */

const bcrypt = require('bcryptjs'); // Bcrypt for hashing passwords
const jwt = require('jsonwebtoken'); // JSON Web Token for authentication
const User = require('../models/userModel'); // User model

/**
 * @function register
 * @description Handles user registration by creating a new user in the database.
 * @param {*} req: the request object containing user details
 * @param {*} res: the response object
 * @returns {Promise<void>} Returns a response with the status of the registration process.
 * @throws {Error} Throws an error if registration fails.
 */
const register = async (req, res) => {
    try {
        const { username, name, email, password, role } = req.body; 
        const hashedPassword = await bcrypt.hash(password, 10);
        
        const newUser = new User({
            username,
            name,
            email,
            password: hashedPassword,
            role
        });

        await newUser.save();
        res.status(201).json({
            message: "User registered successfully with username: " + username,
            user: {
                id: newUser._id,
                username: newUser.username,
                name: newUser.name,
                email: newUser.email,
                role: newUser.role
            }
        });
    } catch (error) {
        res.status(400).json({
            message: "Error registering user: " + error.message,
            error: error.message
        });
    }   
};

/**
 * @function login
 * @description Handles user login by verifying credentials and generating a JWT token. 
 */
const login = async (req, res) => {
    try {
        const { email, password } = req.body;
        const user = await User.findOne({ email }).select('+password');

        if (!user) {
            return res.status(404).json({
                message: "User not found with this email: " + email
            });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(401).json({
                message: "Invalid credentials"
            });
        }

        const token = jwt.sign(
            { id: user._id, role: user.role }, 
            process.env.JWT_SECRET, 
            { expiresIn: '1h' }
        );

        res.status(200).json({
            message: "User logged in successfully",
            token: token,
            user: {
                id: user._id,
                username: user.username,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {
        res.status(500).json({
            message: "Error logging in: " + error.message,
            error: error.message
        });
    }
};

/**
 * @function logout
 * @description Handles user logout
 */
const logout = async (req, res) => {
    try {
        res.status(200).json({
            message: "User logged out successfully"
        });
    } catch (error) {
        res.status(500).json({
            message: "Error logging out: " + error.message,
            error: error.message
        });
    }
};

module.exports = {
    register,
    login,
    logout
};