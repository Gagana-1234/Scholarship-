const bcrypt = require('bcryptjs');
const db = require('./db');

async function updateAdminUser() {
  try {
    
    const adminName = 'admin';
    const adminEmail = 'admin@123.com';
    const adminPassword = 'admin';

  
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(adminPassword, salt);

    
    const existingAdmin = await db.getUserByRole('admin');

    if (existingAdmin) {
    
      await db.updateUserEmailAndPassword(existingAdmin.email, adminEmail, hashedPassword);
      console.log(`Admin user updated: email set to ${adminEmail} and password changed.`);
    } else {
      
      await db.createUser(adminName, adminEmail, hashedPassword, 'admin');
      console.log(`Admin user created with email ${adminEmail} and password set.`);
    }

    process.exit(0);
  } catch (error) {
    console.error('Error updating admin user:', error);
    process.exit(1);
  }
}

updateAdminUser();
