# Karnataka Scholarship Portal

A comprehensive web application for managing scholarships in Karnataka, enabling students to easily apply for various scholarships and administrators to manage applications efficiently.

## Features

- **User Registration & Authentication**: Secure user registration and login with JWT tokens
- **Scholarship Applications**: Students can apply for multiple scholarships with detailed forms
- **Admin Dashboard**: Administrators can view, approve/reject applications and manage scholarships
- **Email Notifications**: Automated email notifications for application submissions and status updates
- **Responsive Frontend**: Clean, user-friendly interface for both students and admins
- **Database Management**: SQLite database with predefined scholarship data
- **Security**: Password hashing, JWT authentication, and role-based access control

## Tech Stack

- **Backend**: Node.js, Express.js
- **Database**: SQLite3
- **Authentication**: JWT (JSON Web Tokens), bcryptjs for password hashing
- **Email**: Nodemailer for SMTP email sending
- **Frontend**: HTML5, CSS3, Vanilla JavaScript
- **Other**: CORS for cross-origin requests, dotenv for environment variables

## Installation

1. **Clone the repository**:
   ```bash
   git clone <repository-url>
   cd scholarship-portal
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Set up environment variables**:
   Create a `.env` file in the root directory with:
   ```
   PORT=3000
   JWT_SECRET=your_jwt_secret_key_change_in_production
   EMAIL_HOST=smtp.gmail.com
   EMAIL_PORT=587
   EMAIL_USER=your-email@gmail.com
   EMAIL_PASS=your-app-password
   ```

4. **Initialize the database**:
   The database will be automatically created when you start the server. Default scholarships will be seeded.

5. **Create admin user** (optional):
   ```bash
   node updateAdminUser.js
   ```
   This creates an admin user with email `admin@123.com` and password `admin`.

## Usage

1. **Start the development server**:
   ```bash
   npm run dev
   ```

2. **Start the production server**:
   ```bash
   npm start
   ```

3. **Access the application**:
   Open your browser and go to `http://localhost:3000`

4. **Test email functionality**:
   ```bash
   node sendTestEmail.js recipient@example.com
   ```

## API Endpoints

### Authentication
- `POST /api/register` - User registration
- `POST /api/login` - User login

### Scholarships
- `GET /api/scholarships` - Get all available scholarships

### Applications
- `POST /api/applications` - Submit a scholarship application (authenticated)
- `GET /api/applications/:userId` - Get user's applications (authenticated)

### Admin (Admin role required)
- `GET /api/admin/applications` - Get all applications
- `PUT /api/admin/applications/:id/status` - Update application status
- `GET /api/admin/scholarships` - Get all scholarships
- `POST /api/admin/scholarships` - Add new scholarship
- `PUT /api/admin/scholarships/:id` - Update scholarship
- `DELETE /api/admin/scholarships/:id` - Delete scholarship

## Database Schema

### Users Table
- id, name, email, password_hash, role, created_at

### Applications Table
- id, user_id, full_name, phone, district, category, education, income, scholarship, cgpa, reason, status, created_at

### Scholarships Table
- id, name, amount, eligibility, description, category, department, link, created_at

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the LICENSE file for details.
