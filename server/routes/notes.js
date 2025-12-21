const express = require('express');
const router = express.Router();
const prisma = require('../prismaClient');
const verifyToken = require('../middleware/auth');
const { checkNoteLimit, canDeleteNote } = require('../middleware/subscription');

// Use auth middleware for all routes
router.use(verifyToken);

// Get all notes for user
router.get('/', async (req, res) => {
  try {
    const notes = await prisma.note.findMany({
      where: { userId: req.user.id }
    });
    res.json(notes);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch notes" });
  }
});

// Create note (Gated)
router.post('/', checkNoteLimit, async (req, res) => {
  try {
    const { title, content } = req.body;
    if (!title) {
      return res.status(400).json({ error: "Title is required" });
    }

    const note = await prisma.note.create({
      data: {
        title,
        content: content || "",
        userId: req.user.id
      }
    });
    res.status(201).json(note);
  } catch (error) {
    res.status(500).json({ error: "Failed to create note" });
  }
});

// Update note
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { title, content } = req.body;

    // Verify ownership
    const existingNote = await prisma.note.findUnique({ where: { id: parseInt(id) } });
    if (!existingNote || existingNote.userId !== req.user.id) {
      return res.status(404).json({ error: "Note not found" });
    }

    const note = await prisma.note.update({
      where: { id: parseInt(id) },
      data: { title, content }
    });
    res.json(note);
  } catch (error) {
    res.status(500).json({ error: "Failed to update note" });
  }
});

// Delete note (Gated)
router.delete('/:id', canDeleteNote, async (req, res) => {
  try {
    const { id } = req.params;

    // Verify ownership
    const existingNote = await prisma.note.findUnique({ where: { id: parseInt(id) } });
    if (!existingNote || existingNote.userId !== req.user.id) {
      return res.status(404).json({ error: "Note not found" });
    }

    await prisma.note.delete({ where: { id: parseInt(id) } });
    res.json({ message: "Note deleted" });
  } catch (error) {
    res.status(500).json({ error: "Failed to delete note" });
  }
});

module.exports = router;
