const db = require('../database/db');

function validId(value) {
    return /^[1-9]\d*$/.test(String(value)) && Number.isSafeInteger(Number(value));
}

function getOptionalText(value, maxLength) {
    if (value === undefined) return null;
    if (typeof value !== 'string') return '';
    const trimmed = value.trim();
    return trimmed && trimmed.length <= maxLength ? trimmed : '';
}

exports.getInventoryForProduct = (req, res) => {
    const { product_id } = req.params;
    if (!validId(product_id)) return res.status(400).json({ error: 'Invalid product ID.' });

    db.all('SELECT * FROM Inventory WHERE product_id = ? ORDER BY size, color', [Number(product_id)], (err, rows) => {
        if (err) return res.status(500).json({ error: 'Failed to retrieve product inventory.' });
        res.json(rows);
    });
};

exports.addInventory = (req, res) => {
    const { product_id, size, color, stock_quantity } = req.body;
    const numericProductId = Number(product_id);
    const numericStock = Number(stock_quantity);
    const trimmedSize = getOptionalText(size, 40);
    const trimmedColor = getOptionalText(color, 50);

    if (!Number.isSafeInteger(numericProductId) || numericProductId <= 0 || !trimmedSize || !trimmedColor ||
        stock_quantity === '' || stock_quantity == null || !Number.isSafeInteger(numericStock) || numericStock < 0) {
        return res.status(400).json({ error: 'Invalid inventory data. Check the product, size, color, and stock quantity.' });
    }

    db.run(
        'INSERT INTO Inventory (product_id, size, color, stock_quantity) VALUES (?, ?, ?, ?)',
        [numericProductId, trimmedSize, trimmedColor, numericStock],
        function(err) {
            if (err) {
                if (err.message.includes('UNIQUE constraint failed')) {
                    return res.status(409).json({ error: 'Inventory record for this size and color already exists.' });
                }
                if (err.message.includes('FOREIGN KEY constraint failed')) {
                    return res.status(400).json({ error: 'Selected product does not exist.' });
                }
                return res.status(500).json({ error: 'Failed to create inventory record.' });
            }
            res.status(201).json({
                id: this.lastID,
                product_id: numericProductId,
                size: trimmedSize,
                color: trimmedColor,
                stock_quantity: numericStock
            });
        }
    );
};

exports.updateInventory = (req, res) => {
    const { id } = req.params;
    const { size, color, stock_quantity } = req.body;
    if (!validId(id)) return res.status(400).json({ error: 'Invalid inventory record ID.' });
    if (size === undefined && color === undefined && stock_quantity === undefined) {
        return res.status(400).json({ error: 'Provide inventory details to update.' });
    }

    const trimmedSize = getOptionalText(size, 40);
    const trimmedColor = getOptionalText(color, 50);
    const numericStock = stock_quantity === undefined ? null : Number(stock_quantity);
    if ((size !== undefined && !trimmedSize) || (color !== undefined && !trimmedColor) ||
        (stock_quantity !== undefined && (stock_quantity === '' || !Number.isSafeInteger(numericStock) || numericStock < 0))) {
        return res.status(400).json({ error: 'Invalid inventory data. Check the size, color, and stock quantity.' });
    }

    db.run(
        'UPDATE Inventory SET size = COALESCE(?, size), color = COALESCE(?, color), stock_quantity = COALESCE(?, stock_quantity), updated_at = CURRENT_TIMESTAMP WHERE id = ?',
        [trimmedSize, trimmedColor, numericStock, Number(id)],
        function(err) {
            if (err) {
                if (err.message.includes('UNIQUE constraint failed')) {
                    return res.status(409).json({ error: 'Inventory record for this size and color already exists.' });
                }
                return res.status(500).json({ error: 'Failed to update inventory record.' });
            }
            if (this.changes === 0) return res.status(404).json({ error: 'Inventory record not found.' });
            res.json({ message: 'Inventory updated successfully.' });
        }
    );
};

exports.deleteInventory = (req, res) => {
    const { id } = req.params;
    if (!validId(id)) return res.status(400).json({ error: 'Invalid inventory record ID.' });

    db.run('DELETE FROM Inventory WHERE id = ?', [Number(id)], function(err) {
        if (err) return res.status(500).json({ error: 'Failed to delete inventory record.' });
        if (this.changes === 0) return res.status(404).json({ error: 'Inventory record not found.' });
        res.json({ message: 'Inventory record deleted successfully.' });
    });
};

exports.getAllInventory = (req, res) => {
    const query = `
        SELECT i.*, p.name as product_name, c.name as category_name
        FROM Inventory i
        JOIN Products p ON i.product_id = p.id
        JOIN Categories c ON p.category_id = c.id
        ORDER BY p.name, i.size, i.color
    `;
    db.all(query, [], (err, rows) => {
        if (err) return res.status(500).json({ error: 'Failed to retrieve inventory.' });
        res.json(rows);
    });
};
