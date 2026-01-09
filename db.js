const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, 'scholarship_portal.db');

const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Error opening database:', err.message);
  } else {
    console.log('Connected to SQLite database.');
    initializeDatabase();
  }
});


function initializeDatabase() {
  
  db.serialize(() => {
   
    db.run(`
      CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        email TEXT UNIQUE NOT NULL,
        password_hash TEXT NOT NULL,
        role TEXT DEFAULT 'user',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `, (err) => {
      if (err) {
        console.error('Error creating users table:', err.message);
      } else {
        console.log('Users table ready.');
      }
    });

   
    db.run(`
      CREATE TABLE IF NOT EXISTS applications (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        full_name TEXT NOT NULL,
        phone TEXT NOT NULL,
        district TEXT NOT NULL,
        category TEXT NOT NULL,
        education TEXT NOT NULL,
        income TEXT NOT NULL,
        scholarship TEXT NOT NULL,
        cgpa TEXT NOT NULL,
        reason TEXT NOT NULL,
        status TEXT DEFAULT 'Submitted',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users (id)
      )
    `, (err) => {
      if (err) {
        console.error('Error creating applications table:', err.message);
      } else {
        console.log('Applications table ready.');
      }
    });

    
    db.run(`
      CREATE TABLE IF NOT EXISTS scholarships (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        amount TEXT NOT NULL,
        eligibility TEXT NOT NULL,
        description TEXT NOT NULL,
        category TEXT NOT NULL,
        department TEXT NOT NULL,
        link TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `, (err) => {
      if (err) {
        console.error('Error creating scholarships table:', err.message);
      } else {
        console.log('Scholarships table ready.');
        
        db.get('SELECT COUNT(*) as count FROM scholarships', (err, row) => {
          if (err) {
            console.error('Failed to check scholarships count:', err.message);
            return;
          }
          const defaults = [
            ['Pre-Matric Scholarship', '₹1,000 - ₹3,000/month', 'Class 1-10, Family income limit varies by category', 'For deserving students in Classes 1-10 from economically weaker sections', 'Pre-Matric', 'Department of Social Welfare', 'https://ssp.karnataka.gov.in'],
            ['Post-Matric Scholarship', '₹2,000 - ₹5,000/month', 'Class 11-12, Diploma, UG, PG courses. Income limit: SC/ST ₹2.5L, OBC ₹2.5L', 'Financial assistance for students pursuing post-matriculation courses', 'Post-Matric', 'Department of Social Welfare', 'https://ssp.karnataka.gov.in'],
            ['Vidyasiri Scholarship (OBC)', '₹15,000/annum + Hostel fee', 'OBC students, Not in government hostel, Post-matric only', 'Covers food, accommodation, and stipend for OBC students', 'OBC Category', 'Department of Backward Classes Welfare', 'https://karepass.cgg.gov.in'],
            ['SC/ST Scholarship', '₹1,500 - ₹3,000/month', 'SC/ST category students, Family income limit: ₹2.5 lakh', 'Support for SC and ST students to pursue higher education', 'SC/ST Category', 'Social Welfare Department', 'https://ssp.karnataka.gov.in'],
            ['Minority Community Scholarship', '₹1,000 - ₹4,000/month', 'Muslim, Christian, Sikh, Buddhist, Jain, Parsi communities', 'For students from minority communities pursuing education', 'Minority', 'Directorate of Minorities', 'https://ssp.karnataka.gov.in'],
            ['CM Raitha Vidya Nidhi', '₹2,000 - ₹4,000/month', 'Children of registered farmers in Karnataka, Any level of study', 'Special scholarship for children of farmers pursuing education', 'Farmers Child', 'Agriculture Department', 'https://ssp.karnataka.gov.in']
          ];

          if (row && row.count === 0) {
            console.log('Seeding default scholarships...');

            const stmt = db.prepare('INSERT INTO scholarships (name, amount, eligibility, description, category, department, link) VALUES (?, ?, ?, ?, ?, ?, ?)');
            defaults.forEach(d => stmt.run(d, (e) => {
              if (e) console.error('Failed to seed scholarship:', e.message);
            }));
            stmt.finalize(() => console.log('Default scholarships seeded.'));
          } else {
            
            db.all('SELECT name FROM scholarships', (err2, rows2) => {
              if (err2) {
                console.error('Failed to read scholarships for seeding:', err2.message);
                return;
              }
              const existing = new Set(rows2.map(r => r.name));
              const toInsert = defaults.filter(d => !existing.has(d[0]));
              if (toInsert.length > 0) {
                console.log('Inserting missing default scholarships:', toInsert.map(d => d[0]).join(', '));
                const stmt2 = db.prepare('INSERT INTO scholarships (name, amount, eligibility, description, category, department, link) VALUES (?, ?, ?, ?, ?, ?, ?)');
                toInsert.forEach(d => stmt2.run(d, (e) => {
                  if (e) console.error('Failed to seed scholarship:', e.message);
                }));
                stmt2.finalize(() => console.log('Missing default scholarships added.'));
              }
            });
          }
        });
      }
    });
  });
}


function getUserByEmail(email) {
  return new Promise((resolve, reject) => {
    db.get('SELECT * FROM users WHERE email = ?', [email], (err, row) => {
      if (err) {
        reject(err);
      } else {
        resolve(row);
      }
    });
  });
}

function getUserById(id) {
  return new Promise((resolve, reject) => {
    db.get('SELECT * FROM users WHERE id = ?', [id], (err, row) => {
      if (err) {
        reject(err);
      } else {
        resolve(row);
      }
    });
  });
}

function getUserByRole(role) {
  return new Promise((resolve, reject) => {
    db.get('SELECT * FROM users WHERE role = ?', [role], (err, row) => {
      if (err) {
        reject(err);
      } else {
        resolve(row);
      }
    });
  });
}

function createUser(name, email, passwordHash, role = 'user') {
  return new Promise((resolve, reject) => {
    db.run(
      'INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)',
      [name, email, passwordHash, role],
      function (err) {
        if (err) {
          reject(err);
        } else {
          resolve(this.lastID);
        }
      }
    );
  });
}

function updateUserEmailAndPassword(email, newEmail, newPasswordHash) {
  return new Promise((resolve, reject) => {
    db.run(
      'UPDATE users SET email = ?, password_hash = ? WHERE email = ?',
      [newEmail, newPasswordHash, email],
      function (err) {
        if (err) {
          reject(err);
        } else {
          resolve(this.changes);
        }
      }
    );
  });
}

function createApplication(applicationData) {
  return new Promise((resolve, reject) => {
    const {
      userId,
      fullName,
      phone,
      district,
      category,
      education,
      income,
      scholarship,
      cgpa,
      reason
    } = applicationData;

    db.run(
      `INSERT INTO applications
       (user_id, full_name, phone, district, category, education, income, scholarship, cgpa, reason)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [userId, fullName, phone, district, category, education, income, scholarship, cgpa, reason],
      function (err) {
        if (err) {
          reject(err);
        } else {
          resolve(this.lastID);
        }
      }
    );
  });
}

function getApplicationsByUserId(userId) {
  return new Promise((resolve, reject) => {
    db.all(
      `SELECT id, full_name, phone, district, category, education, income, scholarship, cgpa, reason, status, created_at
       FROM applications
       WHERE user_id = ?
       ORDER BY created_at DESC`,
      [userId],
      (err, rows) => {
        if (err) {
          reject(err);
        } else {
          resolve(rows);
        }
      }
    );
  });
}

function getApplicationById(id) {
  return new Promise((resolve, reject) => {
    db.get(
      `SELECT a.*, u.email as user_email, u.name as user_name
       FROM applications a
       JOIN users u ON a.user_id = u.id
       WHERE a.id = ?`,
      [id],
      (err, row) => {
        if (err) {
          reject(err);
        } else {
          resolve(row);
        }
      }
    );
  });
}

function getAllApplications() {
  return new Promise((resolve, reject) => {
    db.all(
      `SELECT a.*, u.name as user_name, u.email as user_email
       FROM applications a
       JOIN users u ON a.user_id = u.id
       ORDER BY a.created_at DESC`,
      [],
      (err, rows) => {
        if (err) {
          reject(err);
        } else {
          resolve(rows);
        }
      }
    );
  });
}

function updateApplicationStatus(id, status) {
  return new Promise((resolve, reject) => {
    db.run(
      'UPDATE applications SET status = ? WHERE id = ?',
      [status, id],
      function (err) {
        if (err) {
          reject(err);
        } else {
          resolve(this.changes);
        }
      }
    );
  });
}

function getAllScholarships() {
  return new Promise((resolve, reject) => {
    db.all(
      'SELECT * FROM scholarships ORDER BY created_at DESC',
      [],
      (err, rows) => {
        if (err) {
          reject(err);
        } else {
          resolve(rows);
        }
      }
    );
  });
}

function createScholarship(scholarshipData) {
  return new Promise((resolve, reject) => {
    const { name, amount, eligibility, description, category, department, link } = scholarshipData;

    db.run(
      `INSERT INTO scholarships (name, amount, eligibility, description, category, department, link)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [name, amount, eligibility, description, category, department, link],
      function (err) {
        if (err) {
          reject(err);
        } else {
          resolve(this.lastID);
        }
      }
    );
  });
}

function updateScholarship(id, scholarshipData) {
  return new Promise((resolve, reject) => {
    const { name, amount, eligibility, description, category, department, link } = scholarshipData;

    db.run(
      `UPDATE scholarships SET name = ?, amount = ?, eligibility = ?, description = ?, category = ?, department = ?, link = ?
       WHERE id = ?`,
      [name, amount, eligibility, description, category, department, link, id],
      function (err) {
        if (err) {
          reject(err);
        } else {
          resolve(this.changes);
        }
      }
    );
  });
}

function deleteScholarship(id) {
  return new Promise((resolve, reject) => {
    db.run(
      'DELETE FROM scholarships WHERE id = ?',
      [id],
      function (err) {
        if (err) {
          reject(err);
        } else {
          resolve(this.changes);
        }
      }
    );
  });
}

module.exports = {
  getUserById,
  getUserByEmail,
  getApplicationById,
  getUserByRole,
  createUser,
  updateUserEmailAndPassword,
  createApplication,
  getApplicationsByUserId,
  getAllApplications,
  updateApplicationStatus,
  getAllScholarships,
  createScholarship,
  updateScholarship,
  deleteScholarship
};

