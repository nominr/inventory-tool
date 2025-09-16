/**
 * @file itemModel.js
 * @description This file defines the Mongoose schema and model for items in the inventory system.
 */

const mongoose = require('mongoose');

/**
 * @typedef {Object} HistoryEntry
 * @property {mongoose.Schema.Types.ObjectId} user - The user who made the change.
 * @property {String} field - The field that was changed.
 * @property {mongoose.Schema.Types.Mixed} oldValue - The old value of the field.
 * @property {mongoose.Schema.Types.Mixed} newValue - The new value of the field.
 * @property {Date} date - The date when the change was made.
 * @description This schema is used to track changes made to the item, including who made the change, what field was changed, the old and new values, and the date of the change.
 */
const historyEntry = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  field: {
    type: String,
    required: true
  },
  oldValue: mongoose.Schema.Types.Mixed,
  newValue: mongoose.Schema.Types.Mixed,
  date: {
    type: Date,
    default: Date.now
  }
}, { _id: false });

/**
 * @typedef {Object} Item
 * @property {String} name - The name of the item. 
 * @property {String} type - The type of the item (e.g., syrup, jelly, boba, etc.).
 * @property {Number} stock - The current stock level of the item.
 * @property {Number} threshold - The stock threshold for restocking the item.
 * @property {String} status - The current status of the item (e.g., in stock, pending delivery, restock needed).
 * @property {String} store - The store where the item is available (e.g., webstauraunt, suns, GBT, etc.).
 * @property {Array} notes - An array of notes associated with the item, each containing user information and content.
 * @property {Array} history - An array of history entries tracking changes to the item, each containing user, field, old value, new value, and date.
 * @property {Date} dateUpdated - The date when the item was last updated.
 */
const itemSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true,
    },
    type: {
        type: String,
        required: true,
        enum: ['syrup', 'jelly', 'boba', 'powder', 
            'creamer', 'sugar', 'tea', 'snacks', 'ops'], // Define item types
    },
    stock: {
        type: Number,
        required: true,
        min: 0, // Stock cannot be negative
    },
    threshold: {
        type: Number,
        required: true,
        min: 0, // Threshold cannot be negative
    },
    status: {
        type: String,
        required: true,
        enum: ['in stock', 'pending delivery', 're-stock needed'], // Define item status
        default: 'in stock', // Default status is active
    },
    store: {
        type: String,
        required: true,
        enum: ['webstauraunt', 'suns', 'gbt', 'web/suns', 'amazon'], // Define store names
    },
    notes: [
        {
            _id: { type: mongoose.Schema.Types.ObjectId, auto: true },
            user: {
                type: mongoose.Schema.Types.ObjectId,
                ref: 'User', // Reference to User model
                required: true, // User must be specified for notes
            },
            content: {
                type: String,
                required: true,
                trim: true, 
            }, 
            date: {
                type: Date,
                default: Date.now,
            }
        }
    ],
    history: [ historyEntry ],
    dateUpdated: {
        type: Date,
        default: Date.now, // Automatically set to current date
    }
});

module.exports = mongoose.model('Item', itemSchema);