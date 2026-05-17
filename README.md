# Gym Membership Management System

Premium full-stack DBMS project for managing gym members, attendance, memberships, payments, trainers, analytics, and reports.

## Features

- JWT-based admin login with role-aware protected API routes
- Shared database + shared schema multi-tenant architecture with `gym_id` tenant isolation
- Gym registration creates a tenant in the `gyms` collection and a first admin user
- MongoDB database: `gym_management_system`
- Mongoose models for members, plans, attendance, trainers, payments, and admin users
- Member CRUD with search, filters, renewal, QR code generation, image URL support, and automatic BMI calculation
- Attendance check-in/check-out with automatic workout duration
- Payment history, due alerts, membership renewal payment creation, CSV export, PDF invoice generation, and email reminder simulation
- Trainer CRUD with assigned member analytics
- Dashboard charts for revenue, membership distribution, attendance trends, and active/expired status
- Premium React + Tailwind dark UI with glassmorphism, gradients, Lucide icons, and responsive layouts
- Seeder for 100 realistic Indian gym members plus trainers, plans, payments, attendance history, and admin users

## Tech Stack

- Frontend: React.js, Vite, Tailwind CSS, Recharts, Lucide React
- Backend: Node.js, Express.js
- Database: MongoDB
- ODM: Mongoose
- Authentication: JWT + bcrypt password hashing
- Security: Helmet, rate limiting, MongoDB injection sanitization, input validation

## Project Structure

```text
backend/
  config/
  controllers/
  middleware/
  models/
  routes/
  seed/
  utils/
  server.js
frontend/
  src/
    api/
    components/
    context/
    pages/
```

## Setup

1. Install MongoDB locally and make sure it is running.
2. Copy backend environment settings:

```bash
cp backend/.env.example backend/.env
```

3. Install dependencies:

```bash
npm run install:all
npm install
```

4. Seed the database:

```bash
npm run seed
```

5. Start both apps:

```bash
npm run dev
```

Frontend: `http://localhost:5173`  
Backend: `http://localhost:5000`

Demo login:

```text
username: admin
password: Admin@12345
gym id: gym001
```

## MongoDB Schema Summary

- `members`: stores personal details, contact details, physical stats, computed BMI, plan, trainer, emergency contact, membership status, and membership dates.
- `membershipplans`: stores Basic, Standard, Premium, and Elite Personal Training plans with duration, price, features, access type, and discount.
- `attendance`: stores member check-in/check-out events, date, and computed workout duration.
- `trainers`: stores trainer profile, specialization, salary, contact details, and assigned member references.
- `payments`: stores member payments, method, status, amount, payment date, and next due date.
- `adminusers`: stores admin username, bcrypt password hash, role, and last login.
- `gyms`: stores tenant gym details and the generated `gym_id`.

Every tenant-owned collection includes `gym_id`, including admin users, members, membership plans, trainers, attendance, and payments.

## Sample Data

The generated JSON sample data is available at:

```text
backend/seed/sample-data.json
```

Regenerate it with:

```bash
npm run sample --prefix backend
```

Seed MongoDB with:

```bash
npm run seed --prefix backend
```

## API Documentation

See [API_DOCUMENTATION.md](./API_DOCUMENTATION.md) for endpoint details.

## Screenshots

Mock screenshot placeholders for presentation reports are in [docs/screenshots.md](./docs/screenshots.md).

## Future Improvements

- Real file upload storage for member profile images
- Real email/SMS provider integration
- Barcode/QR scanner camera workflow
- Multi-branch gym support
- Payroll and trainer commission module
- Automated renewal receipts over email
