const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, 'scholarship_portal.db');
const db = new sqlite3.Database(dbPath, sqlite3.OPEN_READONLY, (err) => {
    if (err) {
        console.error('Failed to open DB:', err.message);
        process.exit(1);
    }
});

db.all('SELECT id, name, email, role, created_at FROM users', [], (err, rows) => {
    if (err) {
        console.error('Query error:', err.message);
        process.exit(1);
    }

    if (!rows || rows.length === 0) {
        console.log('No users found in the database.');
    } else {
        console.log('Users:');
        rows.forEach(r => {
            console.log(`- id=${r.id} name=${r.name} email=${r.email} role=${r.role} created_at=${r.created_at}`);
        });
    }
    db.close();
});
