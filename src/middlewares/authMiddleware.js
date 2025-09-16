/**
 * @file authMiddleware.js
 * @description This file contains the authentication middleware for verifying JWT tokens.
 */

const jwt = require('jsonwebtoken');

/**
 * @function verifyToken
 * @description Middleware to verify JWT tokens from the request headers or cookies.
 * @param {*} req: the request object containing the token in the Authorization header or cookies.
 * @param {*} res: the response object to send the response back to the client.
 * @param {*} next: the next middleware function to call if the token is valid.
 * @throws {Error} Throws an error if the token is invalid or not provided.
 * @returns 
 */
const verifyToken = (req, res, next) => {
    let token;
    let authHeader = req.headers.authorization || req.headers.Authorization;

    if (authHeader && authHeader.startsWith('Bearer')) {
        token = authHeader.split(' ')[1];

        if (!token) {
            return res.status(401).json({
                message: "No token provided, authorization denied"
            });
        }

        try {
            const decode = jwt.verify(token, process.env.JWT_SECRET);
            req.user = decode;
            console.log("The decoded user:", req.user);
            next();
        } catch (error) {
            return res.status(400).json({
                message: "Invalid token",
                error: error.message
            });
        }
    } else if (req.cookies && req.cookies.token) {
        token = req.cookies.token;
    } else {
        return res.status(401).json({ message: "No authorization header provided" });
    }
};

module.exports = verifyToken;