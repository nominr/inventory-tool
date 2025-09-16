/**
 * @file userRoutes.js
 * @description This file contains the user management routes for handling user-related operations such as viewing, adding, editing, and deleting users.
 */

const express = require('express');
const router = express.Router();
const verifyToken = require('../middlewares/authMiddleware');
const authorizeRoles = require('../middlewares/roleMiddleware');
const bcrypt = require('bcryptjs');
const User = require('../models/userModel');

/**
 * Managers and admins have the following permissions:
 * - View users
 * - View a single user
 * 
 * Only admins have the following permissions:
 * - Add user
 * - Edit user
 * - Delete user
 */

// Managers and admins have the following permissions:
// View users
router.get(
    '/',
    verifyToken,
    authorizeRoles('admin', 'manager'),
    async (req, res) => {
        try {
        const users = await User.find().select('-password'); // hide password
        res.json(users);
        } catch (err) {
        res.status(500).json({ error: err.message });
        }
    }
);

// View a single user
router.get(
    '/:id',
    verifyToken,
    authorizeRoles('admin', 'manager'),
    async (req, res) => {
        try {
            const user = await User.findById(req.params.id).select('-password');
            res.json(user);
        } catch (err) {
        res.status(500).json({ error: err.message });
        }
    }
);

// Only admins have the following permissions:
// Add user
router.post(
    '/',
    verifyToken,
    authorizeRoles('admin'),
    async (req, res) => {
        try {
        const { username, name, email, password, role } = req.body;

        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ error: "Email already in use" });
        }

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
            message: "User created successfully",
            user: {
            id: newUser._id,
            username: newUser.username,
            name: newUser.name,
            email: newUser.email,
            role: newUser.role
            }
        });
        } catch (err) {
        res.status(500).json({ error: err.message });
        }
    }
);

// Edit user
router.put(
    '/:id',
    verifyToken,
    authorizeRoles('admin'),
    async (req, res) => {
        try {
            console.log("req.params.id = ", req.params.id);
            const userToEdit = await User.findById(req.params.id);

            // managers can't edit admins
            if (req.user.role === 'manager' && userToEdit.role === 'admin') {
                return res.status(403).json({ error: "Managers cannot edit admins" });
            }
            const { name, email, role } = req.body;

            const updatedUser = await User.findByIdAndUpdate(
                req.params.id,
                { name, email, role },
                { new: true, runValidators: true }
            ).select('-password');

            if (!updatedUser) return res.status(404).json({ error: "User not found" });

            res.json({ message: "User updated", user: updatedUser });
        } catch (err) {
            res.status(500).json({ error: err.message });
        }
    }
);


// Delete user
router.delete(
    '/:id',
    verifyToken,
    authorizeRoles('admin'),
    async (req, res) => {
        try {
            console.log("req.params.id = ", req.params.id);
            const userToDelete = await User.findById(req.params.id);
            if (!userToDelete) return res.status(404).json({ error: "User not found" });

            // managers can't delete admins
            if (req.user.role === 'manager' && userToDelete.role === 'admin') {
                return res.status(403).json({ error: "Managers cannot delete admins" });
            }

            await userToDelete.deleteOne();

            res.json({ message: "User deleted" });
        } catch (err) {
            res.status(500).json({ error: err.message });
        }
    }
);

// Only admins can access this route
router.get(
    '/admin', 
    verifyToken, 
    authorizeRoles("admin"), 
    (req, res) => {
    res.json({
        message: "Welcome admin!"
    });
});

// Admin and managers can access this route
router.get(
    '/manager', 
    verifyToken, 
    authorizeRoles("admin", "manager"), 
    (req, res) => {
    res.json({
        message: "Welcome manager!"
    });
});

// (All) Admin, managers, and baristas can access this route
router.get(
    '/barista', 
    verifyToken, 
    authorizeRoles("admin", "manager", "barista"), 
    (req, res) => {
    res.json({
        message: "Welcome barista!"
    });
});

module.exports = router;