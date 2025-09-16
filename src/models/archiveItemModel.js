/**
 * @file archiveItemModel.js
 * @description This file defines the Mongoose schema and model for archived items in the inventory system.
 * It includes fields for the original item ID, item details, and a history of changes made to the item.
 */

const mongoose = require('mongoose');

/**
 * @property {mongoose.Schema.Types.ObjectId} user - The user who made the change.
 * @property {String} field - The field that was changed.
 * @property {mongoose.Schema.Types.Mixed} oldValue - The old value of the field.
 * @property {mongoose.Schema.Types.Mixed} newValue - The new value of the field.
 * @property {Date} date - The date when the change was made.
 * @description This schema is used to track changes made to the item, including who made the change, what field was changed, the old and new values, and the date of the change.
 */
const historyEntry = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  field: { type: String, required: true },
  oldValue: mongoose.Schema.Types.Mixed,
  newValue: mongoose.Schema.Types.Mixed,
  date: { type: Date, default: Date.now }
}, { _id: false });

/**
 * @property {mongoose.Schema.Types.ObjectId} originalId - The ID of the original item that was archived.
 * @property {String} name - The name of the archived item.
 * @property {String} type - The type of the archived item (e.g., syrup, jelly, boba, etc.).
 * @property {Number} stock - The stock level of the archived item.
 * @property {Number} threshold - The stock threshold for the archived item.
 * @property {String} status - The status of the archived item (e.g., in stock, pending delivery, restock needed).
 * @property {String} store - The store where the archived item was available (e.g., webstauraunt, suns, GBT, etc.).
 * @property {Array} history - An array of history entries tracking changes to the archived item, each containing user, field, old value, new value, and date.
 * @property {mongoose.Schema.Types.ObjectId} deletedBy - The user who deleted the item.
 * @property {Date} deletedAt - The date when the item was archived.
 */
const archiveSchema = new mongoose.Schema({
  originalId: { type: mongoose.Schema.Types.ObjectId, ref: 'Item', required: true },
  name: String,
  type: String,
  stock: Number,
  threshold: Number,
  status: String,
  store: String,
//   notes: [],
  history: [historyEntry],
  deletedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  deletedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('ArchiveItem', archiveSchema);