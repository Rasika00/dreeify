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
    if (!name) return res.status(400).json({ error: "Category name is required." });

    const query = `INSERT INTO Categories (name, description) VALUES (?, ?)`;
    db.run(query, [name, description], function(err) {
        if (err) return res.status(500).json({ error: err.message });
        res.status(201).json({ id: this.lastID, name, description });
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
