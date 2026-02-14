# Project Management System

A simple project management application with authentication and role-based access control.

## Features

- User registration and login
- Admin and Member roles
- Project management (Admin only)
- Task management
- Task status tracking (Todo → In Progress → Done)

## Tech Stack

- Node.js + Express
- PostgreSQL
- EJS + jQuery
- JWT authentication

## Quick Start

### 1. Install Dependencies
```bash
npm install
```

### 2. Setup Database
```bash
# Create database
psql -U postgres
CREATE DATABASE project_management;
\q
```

### 3. Configure Environment
Edit `.env` file:
```
DB_PASSWORD=your_password
JWT_SECRET=your_secret_key
```

### 4. Run Application
```bash
npm start
```

Visit: http://localhost:3000

## How to Use

### First Time Setup
1. Go to http://localhost:3000/register
2. Create an admin account
3. Create a member account
4. Login as admin to create projects
5. Assign members to projects
6. Start creating tasks!

### Admin Features
- Create/delete projects
- Assign members to projects
- View all projects
- Full task management

### Member Features
- View assigned projects
- Create tasks
- Update task status
- Collaborate with team

## Task Status Rules

Valid transitions:
- Todo → In Progress ✓
- In Progress → Done ✓
- In Progress → Todo ✓

Invalid transitions:
- Todo → Done ✗
- Done → anything ✗

## Database Tables

- **users** - User accounts with roles
- **projects** - Project information
- **project_members** - Project assignments
- **tasks** - Tasks with status

## Security

- bcrypt password hashing
- JWT tokens in httpOnly cookies
- Role-based authorization
- Input validation

## Development

To run in development mode with auto-reload:
```bash
npm run dev
```
