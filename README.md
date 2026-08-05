# 📚 EduNexus — Learning Course Management System

A full-stack Learning Course Management System that enables administrators to manage courses, students, instructors, and enrollments through a clean web interface.

---

# 🛠️ Tech Stack

- Frontend: HTML5, CSS3, JavaScript
- Backend: Node.js + Express.js
- Database: MySQL

---

# 📁 Project Structure

```
edunexus/
├── backend/
│   ├── server.js              ← Express server
│   ├── db.js                  ← MySQL database connection
│   ├── package.json
│   └── package-lock.json
│
├── frontend/
│   ├── index.html             ← Dashboard
│   ├── students.html          ← Student Management
│   ├── instructors.html       ← Instructor Management
│   ├── courses.html           ← Course Management
│   ├── enrollments.html       ← Enrollment Management
│   ├── student-portal.html    ← Student Portal
│   ├── styles.css             ← Application styling
│   ├── app.js                 ← Dashboard logic
│   ├── students.js
│   ├── instructors.js
│   ├── courses.js
│   ├── enrollments.js
│   ├── student-portal.js
│   └── sidebar.js
│
└── database/
    └── database.sql           ← Database schema and sample data
```

---

# ✨ Features

- 📚 Course Management
- 👨‍🎓 Student Management
- 👩‍🏫 Instructor Management
- 📝 Student Enrollment
- 🔍 Search & Filter Records
- 📊 Dashboard Overview
- 🗄️ MySQL Database Integration
- 📱 Responsive User Interface

---

# ⚙️ Setup Instructions

## Step 1 — Install MySQL

Ensure MySQL 8.x is installed and running.

---

## Step 2 — Create Database

Open MySQL Workbench or MySQL Terminal and execute:

```sql
source database/database.sql;
```

This creates all required tables and inserts sample data.

---

## Step 3 — Install Backend Dependencies

```bash
cd backend
npm install
```

---

## Step 4 — Configure Database

Update the MySQL credentials inside:

```
backend/db.js
```

Example:

```javascript
host: "localhost",
user: "root",
password: "YOUR_PASSWORD",
database: "edunexus"
```

---

## Step 5 — Start Backend

```bash
cd backend
npm start
```

Server starts on

```
http://localhost:5000
```

---

## Step 6 — Run Frontend

Open

```
frontend/index.html
```

in your browser

or use

```
Live Server
```

in VS Code.

---

# 🌐 API Overview

## Students

- GET /students
- POST /students
- PUT /students/:id
- DELETE /students/:id

---

## Instructors

- GET /instructors
- POST /instructors
- PUT /instructors/:id
- DELETE /instructors/:id

---

## Courses

- GET /courses
- POST /courses
- PUT /courses/:id
- DELETE /courses/:id

---

## Enrollments

- GET /enrollments
- POST /enrollments
- DELETE /enrollments/:id

---

# 🗃️ Database Schema

### students

- id
- name
- email
- phone

### instructors

- id
- name
- department
- email

### courses

- id
- course_name
- instructor_id
- duration

### enrollments

- id
- student_id
- course_id
- enrollment_date

---

# 🚀 Future Improvements

- User Authentication
- Role-Based Access Control
- Certificate Generation
- Attendance Management
- Course Progress Tracking
- Email Notifications
- Analytics Dashboard
