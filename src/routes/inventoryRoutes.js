/**
 * @file inventoryRoutes.js
 * @description This file contains the routes for managing inventory items, including viewing, creating, updating, and deleting items.
 */

const express = require('express');
const router = express.Router();
const Item = require('../models/itemModel');
const verifyToken = require('../middlewares/authMiddleware');
const authorizeRoles = require('../middlewares/roleMiddleware');
const ArchiveItem = require('../models/archiveItemModel');

/**
 * All users can access the following permissions (barista, manager, admin):
 * - View all items
 * - View a single item by ID
 * - Report (add notes) on an item
 * - Edit note on item
 * - Delete note on item
 * - Update item status
 * 
 * Managers and admins can also:
 * - Create new item
 * - Edit item
 * - Delete item
 */

/**
 * GET /api/inventory/archived
 * Admins only — list all archived (deleted) items with their history
 */
router.get(
  '/archived',
  verifyToken,
  authorizeRoles('admin'),
  async (req, res) => {
    try {
      const archived = await ArchiveItem.find()
        .populate('history.user', 'name')
        .populate('deletedBy', 'name')
        .sort({ deletedAt: -1 });
      res.status(200).json(archived);
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  }
);

/**
 * GET /api/inventory/archived/:originalId
 * Admins only — view the archive record for a specific item
 */
router.get(
  '/archived/:originalId',
  verifyToken,
  authorizeRoles('admin'),
  async (req, res) => {
    try {
      const record = await ArchiveItem.findOne({ originalId: req.params.originalId })
        .populate('history.user', 'name')
        .populate('deletedBy', 'name');
      if (!record) {
        return res.status(404).json({ message: 'Archived record not found' });
      }
      res.status(200).json(record);
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  }
);


// All users can access these permissions
// Mark low, report, and view

// View all items
router.get(
    '/',
    verifyToken,
    authorizeRoles("admin", "manager", "barista"),
    async (req, res) => {
        try {
            const items = await Item.find();
            res.status(200).json(items);
        } catch (error) {
            res.status(500).json({ message: error.message });
        }
    }
);

// View a single item by ID
// GET /api/inventory/:id  — View a single item *with* notes & history
router.get(
    '/:id',
    verifyToken,
    authorizeRoles('admin','manager','barista'),
    async (req, res) => {
        const item = await Item.findById(req.params.id)
        .populate('notes.user','name')
        .populate('history.user','name');
        if (!item) return res.status(404).json({ message: 'Not found' });
        res.json(item);
    }
);



// Report (add notes) on an item
router.patch(
    '/:id/notes',
    verifyToken,
    authorizeRoles("admin", "manager", "barista"),
    async (req, res) => {
        const { content } = req.body;
        if (!content || content.trim() === '') {
            return res.status(400).json({ message: "Note is required" });
        }

        try {
            const item = await Item.findById(req.params.id).populate('notes.user', 'name');
            // const item = await Item.findById(req.params.id);
            if (!item) {
                return res.status(404).json({ message: "Item not found" });
            }

            const newNote = {
                user: req.user.id,
                content: content.trim(),
                date: new Date()
            };

            item.notes.push(newNote);
            item.history.push({
                user: req.user.id,
                field: 'notes',
                oldValue: null,
                newValue: newNote.content
            });
            // await item.save();
            item.dateUpdated = new Date();
            await item.save();
            await item.populate('notes.user', 'name');
            await item.populate('history.user','name'); 

            const populatedItem = await Item.findById(req.params.id).populate('notes.user', 'name');
            res.status(200).json(populatedItem);

        } catch (error) {
            res.status(500).json({ message: error.message });
        }
    }
);

// Edit note on item
router.put(
    '/:itemId/notes/:noteId',
    verifyToken,
    authorizeRoles('admin', 'manager', 'barista'),
    async (req, res) => {
        const { itemId, noteId } = req.params;
        const { content } = req.body;

        if (!content || content.trim() === '') {
        return res.status(400).json({ error: 'Note content is required' });
        }

        try {            
        //   const item = await Item.findById(itemId);
        const item = await Item.findById(itemId).populate('notes.user', 'name');
        if (!item) return res.status(404).json({ error: 'Item not found' });

        const note = item.notes.id(noteId);
        
        const noteUserId = typeof note.user === 'object' ? note.user._id.toString() : note.user.toString();
        if (noteUserId !== req.user.id && req.user.role !== 'admin') {
            return res.status(403).json({ error: 'Not authorized' });
        }
        if (!note) return res.status(404).json({ error: 'Note not found' });

        if (note.user.toString() !== req.user.id && req.user.role !== 'admin') {
            return res.status(403).json({ error: 'Not authorized to edit this note' });
        }

        const oldContent = note.content;
        note.content = content.trim();
        note.date = Date.now();

        // now log:
        item.history.push({
        user: req.user.id,
        field: 'notes',
        oldValue: oldContent,
        newValue: note.content
        });
        await item.save();
        await item.populate('notes.user', 'name');

        res.json({ message: 'Note updated', note });
        } catch (err) {
        res.status(500).json({ error: err.message });
        }
    }
);

// Delete note on item
router.delete(
    '/:itemId/notes/:noteId',
    verifyToken,
    authorizeRoles('admin', 'manager', 'barista'),
    async (req, res) => {
        const { itemId, noteId } = req.params;

        try {
        const item = await Item.findById(itemId).populate('notes.user', 'name');
        if (!item) return res.status(404).json({ error: 'Item not found' });

        const noteIndex = item.notes.findIndex(note => note._id.toString() === noteId);
        if (noteIndex === -1) return res.status(404).json({ error: 'Note not found' });

        // Check if the user is authorized to delete the note
        if (item.notes[noteIndex].user.toString() !== req.user.id && req.user.role !== 'admin') {
            return res.status(403).json({ error: 'Not authorized to delete this note' });
        }

        const oldNote = item.notes[noteIndex];
        item.notes.splice(noteIndex, 1);

        // Enhanced history: include who originally wrote the note
        item.history.push({
          user: req.user.id, // deleter
          field: 'notes',
          oldValue: `(${oldNote.user?.name || oldNote.user}) said "${oldNote.content}"`,
          newValue: null
        });

        await item.save();
        await item.populate('notes.user', 'name');

        res.json({ message: 'Note deleted' });

        } catch (err) {
        res.status(500).json({ error: err.message });
        }
    }
);

// Update item status
router.patch(
    '/:id/status',
    verifyToken,
    authorizeRoles('admin','manager','barista'),
    async (req, res) => {
        const { status } = req.body;
        const valid = ['in stock','pending delivery','re-stock needed']; 
        if (!valid.includes(status)) {
        return res.status(400).json({ message: 'Invalid status' });
        }
        const item = await Item.findById(req.params.id);
        if (!item) return res.status(404).json({ message: 'Item not found' });

        // Log the status change
        item.history.push({
        user: req.user.id,
        field: 'status',
        oldValue: item.status,
        newValue: status
        });

        // Apply and save
        item.status = status;
        item.dateUpdated = new Date();
        await item.save();

        // Return with populated history
        const out = await Item.findById(item._id).populate('history.user','name');
        res.json(out);
    }
);


// Managers and admins: create new item
router.post(
    '/',
    verifyToken,
    authorizeRoles('admin', 'manager'),
    async (req, res) => {
        try {
        const { name, type, stock, threshold, status, store } = req.body;
        const item = new Item({ name, type, stock, threshold, status, store });

        // Initial creation log
        item.history.push({
            user: req.user.id,
            field: 'created',
            oldValue: null,
            newValue: name
            // newValue: { name, type, stock, threshold, status, store }
        });

        const savedItem = await item.save();
        await savedItem.populate('history.user','name');
        res.status(201).json(savedItem);
        } catch (error) {
        res.status(400).json({ message: error.message });
        }
    }
);

// Edit item
router.put(
  '/:id',
  verifyToken,
  authorizeRoles('admin', 'manager'),
  async (req, res) => {
    try {
      const item = await Item.findById(req.params.id);
      if (!item) return res.status(404).json({ message: 'Item not found' });

      const fields = ['name', 'type', 'stock', 'threshold', 'status', 'store'];
      fields.forEach(field => {
        if (req.body[field] !== undefined && req.body[field] !== item[field]) {
          item.history.push({
            user: req.user.id,
            field,
            oldValue: item[field],
            newValue: req.body[field]
          });
          item[field] = req.body[field];
        }
      });

      item.dateUpdated = new Date();
      await item.save();

      const updated = await Item.findById(item._id)
        .populate('history.user', 'name');
      res.json(updated);
    } catch (err) {
      res.status(400).json({ message: err.message });
    }
  }
);



// Delete item
router.delete(
  '/:id',
  verifyToken,
  authorizeRoles('admin', 'manager'),
  async (req, res) => {
    try {
      const item = await Item.findById(req.params.id);
      if (!item) return res.status(404).json({ message: 'Item not found' });

      // Archive the item
      await ArchiveItem.create({
        originalId: item._id,
        name: item.name,
        type: item.type,
        stock: item.stock,
        threshold: item.threshold,
        status: item.status,
        store: item.store,
        history: item.history,
        deletedBy: req.user.id
      });

      // Remove from main collection
      await item.deleteOne();

      res.json({ message: 'Item archived and deleted' });
    } catch (err) {
      res.status(400).json({ message: err.message });
    }
  }
);


module.exports = router;