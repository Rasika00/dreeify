const db = require('../database/db');

exports.getAllCategories = (req, res) => {
    const query = `SELECT * FROM Categories`;
    db.all(query, [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
};

exports.createCategory = (req, res) => {
    const { name, description } = req.body;
    const trimmedName = name ? name.trim() : '';
    if (!trimmedName) return res.status(400).json({ error: "Category name is required." });

    const query = `INSERT INTO Categories (name, description) VALUES (?, ?)`;
    db.run(query, [trimmedName, description ? description.trim() : ''], function(err) {
        if (err) {
            if (err.message.includes('UNIQUE constraint failed')) {
                return res.status(409).json({ error: "Category with this name already exists." });
            }
            return res.status(500).json({ error: err.message });
        }
        res.status(201).json({ id: this.lastID, name: trimmedName, description: description ? description.trim() : '' });
    });
};

exports.deleteCategory = (req, res) => {
    const { id } = req.params;
    const query = `DELETE FROM Categories WHERE id = ?`;
    db.run(query, [id], function(err) {
        if (err) return res.status(500).json({ error: err.message });
        if (this.changes === 0) return res.status(404).json({ error: "Category not found." });
        res.json({ message: "Category deleted successfully." });
    });
};
