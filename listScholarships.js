const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, 'scholarship_portal.db');
const db = new sqlite3.Database(dbPath, sqlite3.OPEN_READONLY, (err) => {
    if (err) {
        console.error('Failed to open DB:', err.message);
        process.exit(1);
    }
});

db.all('SELECT id, name, amount, category, department, link, created_at FROM scholarships ORDER BY created_at DESC', [], (err, rows) => {
    if (err) {
        console.error('Query error:', err.message);
        process.exit(1);
    }

    if (!rows || rows.length === 0) {
        console.log('No scholarships found in the database.');
    } else {
        console.log('Scholarships:');
        rows.forEach(r => {
            console.log(`- id=${r.id} name=${r.name} category=${r.category} amount=${r.amount} created_at=${r.created_at} link=${r.link || ''}`);
        });
    }
    db.close();
});
