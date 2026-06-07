const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const router = express.Router();
const path = require('path');
const rateLimit = require('express-rate-limit');
const { body, validationResult } = require('express-validator');
const { authenticateToken, requireAdmin } = require('../middleware/auth');

const db = new sqlite3.Database(path.resolve(__dirname, '../db/complaints.db'));

// Rate limiting for complaint creation
const complaintLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 10,
  message: { error: 'Too many complaints, please try again later.' },
  standardHeaders: true,
  legacyHeaders: false,
});

// Validation rules for complaint creation
const complaintValidation = [
  body('user').trim().isLength({ min: 1, max: 100 }).withMessage('Name is required'),
  body('complaint').trim().isLength({ min: 1, max: 2000 }).withMessage('Complaint description is required'),
  body('email').isEmail().withMessage('Valid email is required'),
];

// Add this block to create the table if it doesn't exist
db.serialize(() => {
  db.run(`CREATE TABLE IF NOT EXISTS complaints (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user TEXT,
    complaint TEXT,
    date TEXT, 
    hour TEXT,
    email TEXT
  )`);
}); // timestamp

// GET all complaints - different data based on role
router.get('/', require('../middleware/auth').authenticateToken, (req, res) => {
  const isAdmin = req.user.role === 'admin';

  if (isAdmin) {
    db.all("SELECT * FROM complaints", [], (err, rows) => {
      if (err) return res.status(500).send(err.message);
      res.json(rows);
    });
  } else {
    db.all("SELECT id, user, complaint, date, hour FROM complaints", [], (err, rows) => {
      if (err) return res.status(500).send(err.message);
      res.json(rows);
    });
  }
});

// POST - create complaint (authenticated, rate-limited, validated)
router.post('/', authenticateToken, complaintLimiter, complaintValidation, (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      error: 'Invalid input',
      details: process.env.NODE_ENV === 'development' ? errors.array() : undefined
    });
  }

  const { user, complaint, email } = req.body;

  const now = new Date();
  const date = now.toLocaleDateString('pt-BR');
  const hour = now.toLocaleTimeString('pt-BR');

  db.run(
    `INSERT INTO complaints (user, complaint, date, hour, email) VALUES (?, ?, ?, ?, ?)`,
    [user, complaint, date, hour, email],
    function(err) {
      if (err) {
        return res.status(500).send(err.message);
      }

      db.get(`SELECT * FROM complaints WHERE id = ?`, this.lastID, (err, row) => {
        if (err) {
          return res.status(500).send(err.message);
        }

        const isAdmin = req.user.role === 'admin';
        if (!isAdmin) {
          const rowWithoutEmail = { ...row };
          delete rowWithoutEmail.email;
          res.status(201).json(rowWithoutEmail);
        } else {
          res.status(201).json(row);
        }
      });
    }
  );
});

// DELETE - only admins can delete
router.delete('/:id', authenticateToken, requireAdmin, (req, res) => {
  const { id } = req.params;

  db.run(`DELETE FROM complaints WHERE id = ?`, id, function(err) {
    if (err) {
      return res.status(500).send(err.message);
    }
    if (this.changes === 0) {
      return res.status(404).send("Complaint not found.");
    }
    res.status(200).send("Complaint deleted successfully.");
  });
});

module.exports = router;
