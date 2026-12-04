const db = require('../database/db');

exports.getInventoryForProduct = (req, res) => {
    const { product_id } = req.params;
    const query = `SELECT * FROM Inventory WHERE product_id = ?`;
    db.all(query, [product_id], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
};

exports.addInventory = (req, res) => {
    const { product_id, size, color, stock_quantity } = req.body;
    const numericProductId = Number(product_id);
    const numericStock = Number(stock_quantity);
    const trimmedSize = size ? size.trim() : '';
    const trimmedColor = color ? color.trim() : '';

    if (!Number.isInteger(numericProductId) || numericProductId <= 0 || !trimmedSize || !trimmedColor || stock_quantity === '' || stock_quantity == null || !Number.isInteger(numericStock) || numericStock < 0) {
        return res.status(400).json({ error: "Invalid inventory data." });
    }

    const query = `INSERT INTO Inventory (product_id, size, color, stock_quantity) VALUES (?, ?, ?, ?)`;
    db.run(query, [numericProductId, trimmedSize, trimmedColor, numericStock], function(err) {
        if (err) {
            if (err.message.includes('UNIQUE constraint failed')) {
                return res.status(409).json({ error: "Inventory record for this size and color already exists." });
            }
            return res.status(500).json({ error: err.message });
        }
        res.status(201).json({ id: this.lastID, product_id: numericProductId, size: trimmedSize, color: trimmedColor, stock_quantity: numericStock });
    });
};

exports.updateInventory = (req, res) => {
    const { id } = req.params;
    const { stock_quantity } = req.body;
    const numericStock = Number(stock_quantity);
    if (stock_quantity === '' || stock_quantity == null || !Number.isInteger(numericStock) || numericStock < 0) {
        return res.status(400).json({ error: "Invalid stock quantity." });
    }

    const query = `UPDATE Inventory SET stock_quantity = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?`;
    db.run(query, [numericStock, id], function(err) {
        if (err) return res.status(500).json({ error: err.message });
        if (this.changes === 0) return res.status(404).json({ error: "Inventory record not found." });
        res.json({ message: "Inventory updated successfully." });
    });
};

exports.deleteInventory = (req, res) => {
    const { id } = req.params;
    const query = `DELETE FROM Inventory WHERE id = ?`;
    db.run(query, [id], function(err) {
        if (err) return res.status(500).json({ error: err.message });
        if (this.changes === 0) return res.status(404).json({ error: "Inventory record not found." });
        res.json({ message: "Inventory record deleted successfully." });
    });
};

// get all inventory items across all products
exports.getAllInventory = (req, res) => {
    const query = `
        SELECT i.*, p.name as product_name, c.name as category_name
        FROM Inventory i
        JOIN Products p ON i.product_id = p.id
        JOIN Categories c ON p.category_id = c.id
    `;
    db.all(query, [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
};
