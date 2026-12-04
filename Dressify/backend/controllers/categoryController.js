const db = require('../database/db');

function validId(value) {
    return /^[1-9]\d*$/.test(String(value)) && Number.isSafeInteger(Number(value));
}

function optionalDescription(value) {
    return value == null || (typeof value === 'string' && value.trim().length <= 500);
}

exports.getAllCategories = (req, res) => {
    db.all('SELECT * FROM Categories ORDER BY name', [], (err, rows) => {
        if (err) return res.status(500).json({ error: 'Failed to retrieve categories.' });
        res.json(rows);
    });
};

exports.createCategory = (req, res) => {
    const { name, description } = req.body;
    const trimmedName = typeof name === 'string' ? name.trim() : '';
    const trimmedDescription = typeof description === 'string' ? description.trim() : '';

    if (!trimmedName || trimmedName.length > 100 || !optionalDescription(description)) {
        return res.status(400).json({ error: 'Category name is required (maximum 100 characters); description must be 500 characters or fewer.' });
    }

    db.run('INSERT INTO Categories (name, description) VALUES (?, ?)', [trimmedName, trimmedDescription], function(err) {
        if (err) {
            if (err.message.includes('UNIQUE constraint failed')) {
                return res.status(409).json({ error: 'Category with this name already exists.' });
            }
            return res.status(500).json({ error: 'Failed to create category.' });
        }
        res.status(201).json({ id: this.lastID, name: trimmedName, description: trimmedDescription });
    });
};

exports.updateCategory = (req, res) => {
    const { id } = req.params;
    const { name, description } = req.body;

    if (!validId(id)) return res.status(400).json({ error: 'Invalid category ID.' });
    if (name === undefined && description === undefined) {
        return res.status(400).json({ error: 'Provide a category name or description to update.' });
    }

    const trimmedName = name === undefined ? null : typeof name === 'string' ? name.trim() : '';
    const trimmedDescription = description === undefined ? null : typeof description === 'string' ? description.trim() : '';
    if (trimmedName === '' || (trimmedName !== null && trimmedName.length > 100) || !optionalDescription(description)) {
        return res.status(400).json({ error: 'Category name is required (maximum 100 characters); description must be 500 characters or fewer.' });
    }

    db.run(
        'UPDATE Categories SET name = COALESCE(?, name), description = COALESCE(?, description) WHERE id = ?',
        [trimmedName, trimmedDescription, Number(id)],
        function(err) {
            if (err) {
                if (err.message.includes('UNIQUE constraint failed')) {
                    return res.status(409).json({ error: 'Category with this name already exists.' });
                }
                return res.status(500).json({ error: 'Failed to update category.' });
            }
            if (this.changes === 0) return res.status(404).json({ error: 'Category not found.' });
            res.json({ message: 'Category updated successfully.' });
        }
    );
};

exports.deleteCategory = (req, res) => {
    const { id } = req.params;
    if (!validId(id)) return res.status(400).json({ error: 'Invalid category ID.' });

    db.run('DELETE FROM Categories WHERE id = ?', [Number(id)], function(err) {
        if (err) return res.status(500).json({ error: 'Failed to delete category.' });
        if (this.changes === 0) return res.status(404).json({ error: 'Category not found.' });
        res.json({ message: 'Category deleted successfully.' });
    });
};
