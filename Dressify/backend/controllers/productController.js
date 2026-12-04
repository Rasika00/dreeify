const db = require('../database/db');

function validId(value) {
    return /^[1-9]\d*$/.test(String(value)) && Number.isSafeInteger(Number(value));
}

function validDescription(value) {
    return value == null || (typeof value === 'string' && value.trim().length <= 1000);
}

exports.getAllProducts = (req, res) => {
    const query = `
        SELECT p.*, c.name as category_name, COALESCE(SUM(i.stock_quantity), 0) as total_stock
        FROM Products p
        LEFT JOIN Categories c ON p.category_id = c.id
        LEFT JOIN Inventory i ON p.id = i.product_id
        GROUP BY p.id
        ORDER BY p.name
    `;
    db.all(query, [], (err, rows) => {
        if (err) return res.status(500).json({ error: 'Failed to retrieve products.' });
        res.json(rows);
    });
};

exports.createProduct = (req, res) => {
    const { category_id, name, description, price } = req.body;
    const trimmedName = typeof name === 'string' ? name.trim() : '';
    const numericPrice = Number(price);
    const numericCategoryId = Number(category_id);

    if (!trimmedName || trimmedName.length > 120 || price === '' || price == null ||
        !Number.isFinite(numericPrice) || numericPrice < 0 ||
        !Number.isSafeInteger(numericCategoryId) || numericCategoryId <= 0 ||
        !validDescription(description)) {
        return res.status(400).json({ error: 'Invalid product data. Check the name, description, price, and category.' });
    }

    const trimmedDescription = typeof description === 'string' ? description.trim() : '';
    db.run(
        'INSERT INTO Products (category_id, name, description, price) VALUES (?, ?, ?, ?)',
        [numericCategoryId, trimmedName, trimmedDescription, numericPrice],
        function(err) {
            if (err) {
                if (err.message.includes('FOREIGN KEY constraint failed')) {
                    return res.status(400).json({ error: 'Selected category does not exist.' });
                }
                return res.status(500).json({ error: 'Failed to create product.' });
            }
            res.status(201).json({
                id: this.lastID,
                category_id: numericCategoryId,
                name: trimmedName,
                description: trimmedDescription,
                price: numericPrice
            });
        }
    );
};

exports.updateProduct = (req, res) => {
    const { id } = req.params;
    const { category_id, name, description, price } = req.body;
    if (!validId(id)) return res.status(400).json({ error: 'Invalid product ID.' });
    if (category_id === undefined && name === undefined && description === undefined && price === undefined) {
        return res.status(400).json({ error: 'Provide product details to update.' });
    }

    const numericPrice = price === undefined ? null : Number(price);
    const numericCategoryId = category_id === undefined ? null : Number(category_id);
    const trimmedName = name === undefined ? null : typeof name === 'string' ? name.trim() : '';
    const trimmedDescription = description === undefined ? null : typeof description === 'string' ? description.trim() : '';

    if (    (numericPrice !== null && (price == null || price === '' || !Number.isFinite(numericPrice) || numericPrice < 0)) ||
    (numericCategoryId !== null && (!Number.isSafeInteger(numericCategoryId) || numericCategoryId <= 0)) ||
        (trimmedName !== null && (!trimmedName || trimmedName.length > 120)) ||
        (description !== undefined && !validDescription(description))) {
        return res.status(400).json({ error: 'Invalid product data. Check the name, description, price, and category.' });
    }

    db.run(
        'UPDATE Products SET category_id = COALESCE(?, category_id), name = COALESCE(?, name), description = COALESCE(?, description), price = COALESCE(?, price) WHERE id = ?',
        [numericCategoryId, trimmedName, trimmedDescription, numericPrice, Number(id)],
        function(err) {
            if (err) {
                if (err.message.includes('FOREIGN KEY constraint failed')) {
                    return res.status(400).json({ error: 'Selected category does not exist.' });
                }
                return res.status(500).json({ error: 'Failed to update product.' });
            }
            if (this.changes === 0) return res.status(404).json({ error: 'Product not found.' });
            res.json({ message: 'Product updated successfully.' });
        }
    );
};

exports.deleteProduct = (req, res) => {
    const { id } = req.params;
    if (!validId(id)) return res.status(400).json({ error: 'Invalid product ID.' });

    db.run('DELETE FROM Products WHERE id = ?', [Number(id)], function(err) {
        if (err) return res.status(500).json({ error: 'Failed to delete product.' });
        if (this.changes === 0) return res.status(404).json({ error: 'Product not found.' });
        res.json({ message: 'Product deleted successfully.' });
    });
};
