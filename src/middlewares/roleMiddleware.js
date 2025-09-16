/**
 * @file roleMiddleware.js
 * @description This file contains middleware for authorizing user roles in the application.
 */

/**
 * @function authorizeRoles
 * @description Middleware to authorize user roles for accessing specific resources.
 * @param  {...any} allowedRoles: Roles that are allowed to access the resource
 * @returns: {Function} Returns a middleware function that checks if the user's role is allowed.
 * If the user's role is not allowed, it sends a 403 Forbidden response.
 */

const authorizeRoles = (...allowedRoles) => {
    return (req, res, next) => {
        if (!allowedRoles.includes(req.user.role)) {
            return res.status(403).json({
                message: `Access denied. Role ${req.user.role} is not allowed to access this resource.`
            });
        }
        next();
    }
};
module.exports = authorizeRoles;