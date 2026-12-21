const db = require('../services/dataAccess');

exports.getContacts = async (req, res, next) => {
  try {
    const contacts = await db.listContactsByUser(req.user._id);
    res.json({ contacts });
  } catch (err) {
    next(err);
  }
};

exports.createContact = async (req, res, next) => {
  try {
    const { name, relationship, mobile, email, priority = 1, isPrimary = false } = req.body;
    const contact = await db.createContact({
      userId: req.user._id,
      name: name.trim(),
      relationship: relationship.trim(),
      mobile: mobile.trim(),
      email: (email || '').trim().toLowerCase(),
      priority: Number(priority),
      isPrimary: Boolean(isPrimary),
    });
    res.status(201).json({
      message: 'Emergency contact added successfully.',
      contact,
    });
  } catch (err) {
    next(err);
  }
};

exports.updateContact = async (req, res, next) => {
  try {
    const existing = await db.findContactById(req.params.id);
    if (!existing) {
      return res.status(404).json({ message: 'Emergency contact not found.' });
    }
    if (existing.userId !== req.user._id) {
      return res.status(403).json({ message: 'Access denied for this contact.' });
    }

    const updates = {};
    if (req.body.name !== undefined) updates.name = String(req.body.name).trim();
    if (req.body.relationship !== undefined)
      updates.relationship = String(req.body.relationship).trim();
    if (req.body.mobile !== undefined) updates.mobile = String(req.body.mobile).trim();
    if (req.body.email !== undefined) updates.email = String(req.body.email).trim().toLowerCase();
    if (req.body.priority !== undefined) updates.priority = Number(req.body.priority);
    if (req.body.isPrimary !== undefined) updates.isPrimary = Boolean(req.body.isPrimary);

    const updated = await db.updateContact(req.params.id, req.user._id, updates);
    res.json({
      message: 'Emergency contact updated successfully.',
      contact: updated,
    });
  } catch (err) {
    next(err);
  }
};

exports.deleteContact = async (req, res, next) => {
  try {
    const existing = await db.findContactById(req.params.id);
    if (!existing) {
      return res.status(404).json({ message: 'Emergency contact not found.' });
    }
    if (existing.userId !== req.user._id) {
      return res.status(403).json({ message: 'Access denied for this contact.' });
    }

    await db.deleteContact(req.params.id, req.user._id);
    res.json({ message: 'Emergency contact deleted successfully.' });
  } catch (err) {
    next(err);
  }
};
