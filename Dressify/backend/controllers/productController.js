const db = require('../database/db');

// Get all products with their categories and total stock
exports.getAllProducts = (req, res) => {
    const query = `
        SELECT p.*, c.name as category_name, COALESCE(SUM(i.stock_quantity), 0) as total_stock
        FROM Products p
        LEFT JOIN Categories c ON p.category_id = c.id
        LEFT JOIN Inventory i ON p.id = i.product_id
        GROUP BY p.id
    `;
    db.all(query, [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
};

// Create a new product
exports.createProduct = (req, res) => {
    const { category_id, name, description, price } = req.body;
    
    // Basic validation
    if (!name || price == null || price < 0 || !category_id) {
        return res.status(400).json({ error: "Invalid product data." });
    }

    const query = `INSERT INTO Products (category_id, name, description, price) VALUES (?, ?, ?, ?)`;
    db.run(query, [category_id, name, description, price], function(err) {
        if (err) return res.status(500).json({ error: err.message });
        res.status(201).json({ id: this.lastID, category_id, name, description, price });
    });
};

// Update a product
exports.updateProduct = (req, res) => {
    const { id } = req.params;
    const { category_id, name, description, price } = req.body;

    if (price != null && price < 0) {
        return res.status(400).json({ error: "Price cannot be negative." });
    }

    const query = `UPDATE Products SET category_id = COALESCE(?, category_id), name = COALESCE(?, name), description = COALESCE(?, description), price = COALESCE(?, price) WHERE id = ?`;
    db.run(query, [category_id, name, description, price, id], function(err) {
        if (err) return res.status(500).json({ error: err.message });
        if (this.changes === 0) return res.status(404).json({ error: "Product not found." });
        res.json({ message: "Product updated successfully." });
    });
};

// Delete a product
exports.deleteProduct = (req, res) => {
    const { id } = req.params;
    const query = `DELETE FROM Products WHERE id = ?`;
    db.run(query, [id], function(err) {
        if (err) return res.status(500).json({ error: err.message });
        if (this.changes === 0) return res.status(404).json({ error: "Product not found." });
        res.json({ message: "Product deleted successfully." });
    });
};
