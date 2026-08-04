const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');

const dbPath = path.resolve(__dirname, 'dressify.db');

const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error('Error opening database', err.message);
    } else {
        console.log('Connected to the SQLite database.');
        initDb();
    }
});

function initDb() {
    const schemaPath = path.join(__dirname, 'schema.sql');
    const seedPath = path.join(__dirname, 'seed.sql');

    const schema = fs.readFileSync(schemaPath, 'utf8');
    const seed = fs.readFileSync(seedPath, 'utf8');

    db.exec(schema, (err) => {
        if (err) {
            console.error('Error executing schema', err.message);
        } else {
            console.log('Database schema created (or already exists).');
            // We check if Categories are empty to decide if we seed
            db.get("SELECT COUNT(*) AS count FROM Categories", (err, row) => {
                if (!err && row.count === 0) {
                    console.log('Seeding database with dummy data...');
                    db.exec(seed, (err) => {
                        if (err) console.error('Error seeding data', err.message);
                        else console.log('Database seeded successfully.');
                    });
                }
            });
        }
    });
}

module.exports = db;
