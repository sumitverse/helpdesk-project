const express = require('express');
const Ticket = require('../models/Ticket');
const Comment = require('../models/Comment');
const { authMiddleware } = require('../middleware/auth');

const router = express.Router();

router.post('/', authMiddleware, async (req,res) => {
  try {
    const { title, description, priority, slaHours } = req.body;
    const ticket = new Ticket({
      title, description, priority: priority || 'medium',
      createdBy: req.user._id,
      timeline: [{ action: 'created', by: req.user._id, note: 'Ticket created' }]
    });
    if (slaHours) {
      ticket.slaDeadline = new Date(Date.now() + Number(slaHours) * 3600 * 1000);
    }
    await ticket.save();
    res.status(201).json({ ticket });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error creating ticket' });
  }
});

router.get('/', authMiddleware, async (req, res) => {
  try {
    const { limit = 20, offset = 0, search = '', status } = req.query;
    const q = {};
    if (status) q.status = status;
    if (search) {
      const re = new RegExp(search, 'i');
      q.$or = [
        { title: re },
        { description: re },
        { latestComment: re }
      ];
    }
    const total = await Ticket.countDocuments(q);
    const tickets = await Ticket.find(q)
      .sort({ createdAt: -1 })
      .skip(Number(offset))
      .limit(Number(limit))
      .populate('createdBy', 'name email role')
      .populate('assignee', 'name email role')
      .lean();

    const now = new Date();
    const results = tickets.map(t => {
      const slaBreached = t.slaDeadline && (new Date(t.slaDeadline) < now) && (t.status !== 'closed' && t.status !== 'resolved');
      return {
        ...t,
        version: t.__v,
        slaBreached
      };
    });

    res.json({ total, tickets: results });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error fetching tickets' });
  }
});

router.get('/:id', authMiddleware, async (req,res) => {
  try {
    const t = await Ticket.findById(req.params.id)
      .populate('createdBy', 'name email role')
      .populate('assignee', 'name email role')
      .lean();
    if (!t) return res.status(404).json({ message: 'Ticket not found' });

    const comments = await Comment.find({ ticket: t._id }).populate('author', 'name email role').sort({ createdAt: 1 }).lean();
    const now = new Date();
    const slaBreached = t.slaDeadline && (new Date(t.slaDeadline) < now) && (t.status !== 'closed' && t.status !== 'resolved');

    res.json({ ticket: { ...t, version: t.__v, slaBreached }, comments });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error fetching ticket' });
  }
});

router.patch('/:id', authMiddleware, async (req,res) => {
  try {
    const { version, title, description, status, assignee, priority } = req.body;
    if (typeof version === 'undefined') {
      return res.status(400).json({ message: 'version is required for optimistic locking' });
    }
    const ticket = await Ticket.findById(req.params.id);
    if (!ticket) return res.status(404).json({ message: 'Ticket not found' });

    if (ticket.__v !== Number(version)) {
      return res.status(409).json({ message: 'Conflict: version mismatch (stale update)', currentVersion: ticket.__v });
    }

    if (title) ticket.title = title;
    if (description) ticket.description = description;
    if (status) ticket.status = status;
    if (priority) ticket.priority = priority;
    if (assignee) ticket.assignee = assignee;

    ticket.timeline.push({ action: 'updated', by: req.user._id, note: `Updated by ${req.user.name}` });

    await ticket.save();
    const updated = await Ticket.findById(ticket._id)
      .populate('createdBy', 'name email role')
      .populate('assignee', 'name email role')
      .lean();

    res.json({ ticket: { ...updated, version: updated.__v } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error updating ticket' });
  }
});

router.post('/:id/comments', authMiddleware, async (req,res) => {
  try {
    const { text } = req.body;
    if (!text) return res.status(400).json({ message: 'text required' });

    const ticket = await Ticket.findById(req.params.id);
    if (!ticket) return res.status(404).json({ message: 'Ticket not found' });

    const comment = new Comment({ ticket: ticket._id, author: req.user._id, text });
    await comment.save();

    ticket.latestComment = text;
    ticket.timeline.push({ action: 'commented', by: req.user._id, note: text });
    await ticket.save();

    const populatedComment = await comment.populate('author', 'name email role');

    res.status(201).json({ comment: populatedComment, ticketVersion: ticket.__v });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error posting comment' });
  }
});

module.exports = router;
