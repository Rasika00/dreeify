const bcrypt = require('bcrypt');
const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const db = require('../database/db');
const JWT_SECRET = require('../config/jwt');

const RESET_CODE_TTL_MS = 15 * 60 * 1000;

exports.register = async (req, res) => {
    const { email, password } = req.body;
    const normalizedEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';

    if (!normalizedEmail || typeof password !== 'string') {
        return res.status(400).json({ error: 'Email and password are required.' });
    }

    if (normalizedEmail.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
        return res.status(400).json({ error: 'Enter a valid email address.' });
    }

    if (password.length < 8 || Buffer.byteLength(password, 'utf8') > 72) {
        return res.status(400).json({ error: 'Password must be at least 8 characters and no more than 72 bytes.' });
    }

    db.get(`SELECT id FROM Users WHERE LOWER(email) = LOWER(?)`, [normalizedEmail], async (lookupErr, existing) => {
        if (lookupErr) {
            return res.status(500).json({ error: 'Database error during registration' });
        }
        if (existing) {
            return res.status(400).json({ error: 'Email already exists' });
        }

        try {
            const hashedPassword = await bcrypt.hash(password, 10);
            
            db.run(`INSERT INTO Users (email, password) VALUES (?, ?)`, [normalizedEmail, hashedPassword], function(err) {
                if (err) {
                    if (err.message.includes('UNIQUE constraint failed')) {
                        return res.status(400).json({ error: 'Email already exists' });
                    }
                    return res.status(500).json({ error: 'Error registering user' });
                }
                
                // Create token immediately after register so they can log in
                const token = jwt.sign({ id: this.lastID, email: normalizedEmail }, JWT_SECRET, { expiresIn: '24h' });
                res.status(201).json({ message: 'User registered successfully', token, user: { id: this.lastID, email: normalizedEmail } });
            });
        } catch (err) {
            res.status(500).json({ error: 'Server error during registration' });
        }
    });
};

exports.login = (req, res) => {
    const { email, password } = req.body;
    const normalizedEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';

    if (!normalizedEmail || typeof password !== 'string') {
        return res.status(400).json({ error: 'Email and password are required.' });
    }

    db.get(`SELECT * FROM Users WHERE LOWER(email) = LOWER(?)`, [normalizedEmail], async (err, user) => {
        if (err) {
            return res.status(500).json({ error: 'Database error' });
        }
        if (!user) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        try {
            const isMatch = await bcrypt.compare(password, user.password);
            if (!isMatch) {
                return res.status(401).json({ error: 'Invalid credentials' });
            }

            const token = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, { expiresIn: '24h' });
            res.json({ message: 'Logged in successfully', token, user: { id: user.id, email: user.email } });
        } catch (err) {
            res.status(500).json({ error: 'Error validating password' });
        }
    });
};

exports.forgotPassword = (req, res) => {
    const { email } = req.body;

    if (typeof email !== 'string' || !email.trim()) {
        return res.status(400).json({ error: 'Email is required' });
    }

    const normalizedEmail = email.trim().toLowerCase();

    db.get(`SELECT id, email FROM Users WHERE LOWER(email) = LOWER(?)`, [normalizedEmail], (err, user) => {
        if (err) {
            return res.status(500).json({ error: 'Database error' });
        }
        if (!user) {
            return res.status(404).json({ error: 'No account found with that email address' });
        }

        const resetCode = crypto.randomInt(100000, 1000000).toString();
        const expiresAt = new Date(Date.now() + RESET_CODE_TTL_MS).toISOString();

        db.run(`UPDATE PasswordResets SET used = 1 WHERE user_id = ? AND used = 0`, [user.id], (invalidateErr) => {
            if (invalidateErr) {
                return res.status(500).json({ error: 'Failed to prepare password reset' });
            }

            db.run(
                `INSERT INTO PasswordResets (user_id, code, expires_at) VALUES (?, ?, ?)`,
                [user.id, resetCode, expiresAt],
                (insertErr) => {
                    if (insertErr) {
                        return res.status(500).json({ error: 'Failed to generate reset code' });
                    }

                    res.json({
                        message: 'Password reset code generated. It expires in 15 minutes.',
                        resetCode
                    });
                }
            );
        });
    });
};

exports.resetPassword = (req, res) => {
    const { email, code, newPassword } = req.body;

    if (typeof email !== 'string' || typeof code !== 'string' || typeof newPassword !== 'string' || !email.trim() || !code.trim()) {
        return res.status(400).json({ error: 'Email, verification code, and new password are required' });
    }

    if (newPassword.length < 8 || Buffer.byteLength(newPassword, 'utf8') > 72) {
        return res.status(400).json({ error: 'New password must be at least 8 characters and no more than 72 bytes.' });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const normalizedCode = code.trim();

    db.get(`SELECT id FROM Users WHERE LOWER(email) = LOWER(?)`, [normalizedEmail], (err, user) => {
        if (err) {
            return res.status(500).json({ error: 'Database error' });
        }
        if (!user) {
            return res.status(404).json({ error: 'No account found with that email address' });
        }

        db.get(
            `SELECT * FROM PasswordResets WHERE user_id = ? AND code = ? AND used = 0 ORDER BY id DESC LIMIT 1`,
            [user.id, normalizedCode],
            async (resetErr, resetRecord) => {
                if (resetErr) {
                    return res.status(500).json({ error: 'Database error verifying code' });
                }
                if (!resetRecord) {
                    return res.status(400).json({ error: 'Invalid verification code' });
                }
                if (new Date(resetRecord.expires_at).getTime() < Date.now()) {
                    return res.status(400).json({ error: 'Verification code has expired. Please request a new one.' });
                }

                try {
                    const hashedPassword = await bcrypt.hash(newPassword, 10);
                    db.run(`UPDATE Users SET password = ? WHERE id = ?`, [hashedPassword, user.id], (updateErr) => {
                        if (updateErr) {
                            return res.status(500).json({ error: 'Failed to update password' });
                        }

                        db.run(`UPDATE PasswordResets SET used = 1 WHERE id = ?`, [resetRecord.id], () => {
                            res.json({ message: 'Password reset successfully. You can now log in.' });
                        });
                    });
                } catch (hashErr) {
                    res.status(500).json({ error: 'Server error hashing password' });
                }
            }
        );
    });
};
