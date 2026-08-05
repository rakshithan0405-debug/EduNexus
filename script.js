// ============================================================
//  Learning Course Management System
//  script.js  –  Node.js + Express backend
//
//  HOW TO RUN:
//    1. npm install express mysql2 cors
//    2. Update DB_CONFIG below with your MySQL credentials
//    3. node script.js
//    4. Open http://localhost:3000 in your browser
// ============================================================

const express = require("express");
const mysql   = require("mysql2");
const cors    = require("cors");
const path    = require("path");

const app  = express();
const PORT = 3000;

// ── Middleware ───────────────────────────────────────────────
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "public"))); // serves HTML files

// ── Database Connection ──────────────────────────────────────
const DB_CONFIG = {
  host     : "localhost",
  user     : "root",        // change if different
  password : "",            // change to your MySQL password
  database : "lcms_db",
  port     : 3306
};

const db = mysql.createConnection(DB_CONFIG);

db.connect((err) => {
  if (err) {
    console.error("❌  Database connection failed:", err.message);
    process.exit(1);
  }
  console.log("✅  Connected to MySQL database: lcms_db");
});

// ── Helper: run a query and return a Promise ─────────────────
function query(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.query(sql, params, (err, results) => {
      if (err) reject(err);
      else resolve(results);
    });
  });
}

// ============================================================
//  ROUTES
// ============================================================

// ── Root – serve login page ──────────────────────────────────
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "login.html"));
});

// ============================================================
//  ADMIN / LOGIN
// ============================================================

// POST /api/login
app.post("/api/login", async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password)
    return res.status(400).json({ success: false, message: "Username and password required." });

  try {
    const rows = await query(
      "SELECT * FROM admins WHERE username = ? AND password = ?",
      [username, password]
    );
    if (rows.length === 0)
      return res.status(401).json({ success: false, message: "Invalid credentials." });

    res.json({ success: true, message: "Login successful.", admin: rows[0].username });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ============================================================
//  DASHBOARD
// ============================================================

// GET /api/dashboard  – summary counts
app.get("/api/dashboard", async (req, res) => {
  try {
    const sql = `
      SELECT
        (SELECT COUNT(*) FROM students)    AS total_students,
        (SELECT COUNT(*) FROM instructors) AS total_instructors,
        (SELECT COUNT(*) FROM courses)     AS total_courses,
        (SELECT COUNT(*) FROM enrollments) AS total_enrollments
    `;
    const rows = await query(sql);
    res.json({ success: true, data: rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ============================================================
//  STUDENTS
// ============================================================

// GET /api/students  – list all students
app.get("/api/students", async (req, res) => {
  try {
    const rows = await query(
      "SELECT * FROM students ORDER BY created_at DESC"
    );
    res.json({ success: true, data: rows });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/students/:id  – single student
app.get("/api/students/:id", async (req, res) => {
  try {
    const rows = await query(
      "SELECT * FROM students WHERE student_id = ?",
      [req.params.id]
    );
    if (rows.length === 0)
      return res.status(404).json({ success: false, message: "Student not found." });
    res.json({ success: true, data: rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/students  – add a student
app.post("/api/students", async (req, res) => {
  const { name, email, phone, address } = req.body;
  if (!name || !email)
    return res.status(400).json({ success: false, message: "Name and email are required." });

  try {
    const result = await query(
      "INSERT INTO students (name, email, phone, address) VALUES (?, ?, ?, ?)",
      [name, email, phone || null, address || null]
    );
    res.status(201).json({ success: true, message: "Student added.", id: result.insertId });
  } catch (err) {
    if (err.code === "ER_DUP_ENTRY")
      return res.status(409).json({ success: false, message: "Email already exists." });
    res.status(500).json({ success: false, message: err.message });
  }
});

// DELETE /api/students/:id
app.delete("/api/students/:id", async (req, res) => {
  try {
    await query("DELETE FROM students WHERE student_id = ?", [req.params.id]);
    res.json({ success: true, message: "Student deleted." });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ============================================================
//  INSTRUCTORS
// ============================================================

// GET /api/instructors
app.get("/api/instructors", async (req, res) => {
  try {
    const rows = await query(
      "SELECT * FROM instructors ORDER BY created_at DESC"
    );
    res.json({ success: true, data: rows });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/instructors
app.post("/api/instructors", async (req, res) => {
  const { name, email, phone, specialization } = req.body;
  if (!name || !email)
    return res.status(400).json({ success: false, message: "Name and email are required." });

  try {
    const result = await query(
      "INSERT INTO instructors (name, email, phone, specialization) VALUES (?, ?, ?, ?)",
      [name, email, phone || null, specialization || null]
    );
    res.status(201).json({ success: true, message: "Instructor added.", id: result.insertId });
  } catch (err) {
    if (err.code === "ER_DUP_ENTRY")
      return res.status(409).json({ success: false, message: "Email already exists." });
    res.status(500).json({ success: false, message: err.message });
  }
});

// DELETE /api/instructors/:id
app.delete("/api/instructors/:id", async (req, res) => {
  try {
    await query("DELETE FROM instructors WHERE instructor_id = ?", [req.params.id]);
    res.json({ success: true, message: "Instructor deleted." });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ============================================================
//  COURSES
// ============================================================

// GET /api/courses  – with instructor name (JOIN)
app.get("/api/courses", async (req, res) => {
  try {
    const rows = await query(`
      SELECT c.course_id, c.course_name, c.duration, c.fee,
             c.instructor_id, i.name AS instructor_name, c.created_at
      FROM courses c
      LEFT JOIN instructors i ON c.instructor_id = i.instructor_id
      ORDER BY c.created_at DESC
    `);
    res.json({ success: true, data: rows });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/courses/:id
app.get("/api/courses/:id", async (req, res) => {
  try {
    const rows = await query(
      "SELECT * FROM courses WHERE course_id = ?",
      [req.params.id]
    );
    if (rows.length === 0)
      return res.status(404).json({ success: false, message: "Course not found." });
    res.json({ success: true, data: rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/courses
app.post("/api/courses", async (req, res) => {
  const { course_name, duration, fee, instructor_id } = req.body;
  if (!course_name || !duration || !fee)
    return res.status(400).json({ success: false, message: "Course name, duration, and fee are required." });

  try {
    const result = await query(
      "INSERT INTO courses (course_name, duration, fee, instructor_id) VALUES (?, ?, ?, ?)",
      [course_name, duration, fee, instructor_id || null]
    );
    res.status(201).json({ success: true, message: "Course added.", id: result.insertId });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// PUT /api/courses/:id  – edit a course
app.put("/api/courses/:id", async (req, res) => {
  const { course_name, duration, fee, instructor_id } = req.body;
  if (!course_name || !duration || !fee)
    return res.status(400).json({ success: false, message: "Course name, duration, and fee are required." });

  try {
    await query(
      "UPDATE courses SET course_name = ?, duration = ?, fee = ?, instructor_id = ? WHERE course_id = ?",
      [course_name, duration, fee, instructor_id || null, req.params.id]
    );
    res.json({ success: true, message: "Course updated." });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// DELETE /api/courses/:id
app.delete("/api/courses/:id", async (req, res) => {
  try {
    await query("DELETE FROM courses WHERE course_id = ?", [req.params.id]);
    res.json({ success: true, message: "Course deleted." });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ============================================================
//  ENROLLMENTS
// ============================================================

// GET /api/enrollments  – with student & course names (JOIN)
app.get("/api/enrollments", async (req, res) => {
  try {
    const rows = await query(`
      SELECT e.enrollment_id,
             s.student_id, s.name  AS student_name,
             c.course_id,  c.course_name,
             e.enrollment_date, e.status
      FROM enrollments e
      JOIN students s ON e.student_id = s.student_id
      JOIN courses  c ON e.course_id  = c.course_id
      ORDER BY e.enrollment_date DESC
    `);
    res.json({ success: true, data: rows });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/enrollments  – enroll a student
app.post("/api/enrollments", async (req, res) => {
  const { student_id, course_id, enrollment_date, status } = req.body;
  if (!student_id || !course_id || !enrollment_date)
    return res.status(400).json({ success: false, message: "Student, course, and date are required." });

  try {
    const result = await query(
      "INSERT INTO enrollments (student_id, course_id, enrollment_date, status) VALUES (?, ?, ?, ?)",
      [student_id, course_id, enrollment_date, status || "Active"]
    );
    res.status(201).json({ success: true, message: "Student enrolled.", id: result.insertId });
  } catch (err) {
    if (err.code === "ER_DUP_ENTRY")
      return res.status(409).json({ success: false, message: "Student is already enrolled in this course." });
    res.status(500).json({ success: false, message: err.message });
  }
});

// DELETE /api/enrollments/:id
app.delete("/api/enrollments/:id", async (req, res) => {
  try {
    await query("DELETE FROM enrollments WHERE enrollment_id = ?", [req.params.id]);
    res.json({ success: true, message: "Enrollment removed." });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ============================================================
//  START SERVER
// ============================================================
app.listen(PORT, () => {
  console.log(`🚀  Server running at http://localhost:${PORT}`);
  console.log(`    Open http://localhost:${PORT} in your browser`);
});

// ============================================================
//  END OF FILE
// ============================================================
