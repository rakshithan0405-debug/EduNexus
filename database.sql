-- ============================================================
--  Learning Course Management System  –  database.sql
--  Features: Tables, Constraints, Triggers, Views,
--            Stored Procedures, Functions, Indexes
--  Updated: Multi-role (Admin + Student login)
-- ============================================================

CREATE DATABASE IF NOT EXISTS lcms_db;
USE lcms_db;

-- ============================================================
-- DROP everything for clean re-run
-- ============================================================
DROP TRIGGER  IF EXISTS trg_after_enroll;
DROP TRIGGER  IF EXISTS trg_after_unenroll;
DROP TRIGGER  IF EXISTS trg_before_course_insert;
DROP TRIGGER  IF EXISTS trg_after_student_insert;

DROP PROCEDURE IF EXISTS sp_enroll_student;
DROP PROCEDURE IF EXISTS sp_get_student_report;
DROP PROCEDURE IF EXISTS sp_course_summary;
DROP PROCEDURE IF EXISTS sp_drop_enrollment;

DROP FUNCTION IF EXISTS fn_student_course_count;
DROP FUNCTION IF EXISTS fn_course_revenue;

DROP VIEW IF EXISTS vw_enrollment_details;
DROP VIEW IF EXISTS vw_course_instructor;
DROP VIEW IF EXISTS vw_student_summary;
DROP VIEW IF EXISTS vw_revenue_by_course;

DROP TABLE IF EXISTS enrollment_log;
DROP TABLE IF EXISTS enrollments;
DROP TABLE IF EXISTS courses;
DROP TABLE IF EXISTS instructors;
DROP TABLE IF EXISTS students;
DROP TABLE IF EXISTS admins;

-- ============================================================
-- CREATE TABLES WITH CONSTRAINTS
-- ============================================================

CREATE TABLE admins (
    admin_id   INT AUTO_INCREMENT PRIMARY KEY,
    username   VARCHAR(50)  NOT NULL UNIQUE,
    password   VARCHAR(100) NOT NULL,
    email      VARCHAR(100) NOT NULL UNIQUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT chk_admin_email CHECK (email LIKE '%@%')
);

CREATE TABLE students (
    student_id INT AUTO_INCREMENT PRIMARY KEY,
    name       VARCHAR(100) NOT NULL,
    email      VARCHAR(100) NOT NULL UNIQUE,
    phone      VARCHAR(15),
    address    VARCHAR(255),
    password   VARCHAR(100) NOT NULL DEFAULT 'student123',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT chk_student_email CHECK (email LIKE '%@%'),
    CONSTRAINT chk_student_phone CHECK (phone IS NULL OR LENGTH(phone) >= 10)
);

CREATE TABLE instructors (
    instructor_id  INT AUTO_INCREMENT PRIMARY KEY,
    name           VARCHAR(100) NOT NULL,
    email          VARCHAR(100) NOT NULL UNIQUE,
    phone          VARCHAR(15),
    specialization VARCHAR(100),
    created_at     TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT chk_instructor_email CHECK (email LIKE '%@%')
);

CREATE TABLE courses (
    course_id     INT AUTO_INCREMENT PRIMARY KEY,
    course_name   VARCHAR(150) NOT NULL,
    duration      VARCHAR(50)  NOT NULL,
    fee           DECIMAL(10,2) NOT NULL,
    instructor_id INT,
    created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT chk_fee_positive CHECK (fee > 0),
    CONSTRAINT fk_course_instructor
        FOREIGN KEY (instructor_id) REFERENCES instructors(instructor_id)
        ON DELETE SET NULL ON UPDATE CASCADE
);

CREATE TABLE enrollments (
    enrollment_id   INT AUTO_INCREMENT PRIMARY KEY,
    student_id      INT  NOT NULL,
    course_id       INT  NOT NULL,
    enrollment_date DATE NOT NULL,
    status ENUM('Active','Completed','Dropped') DEFAULT 'Active',
    CONSTRAINT uq_enrollment UNIQUE (student_id, course_id),
    CONSTRAINT fk_enroll_student
        FOREIGN KEY (student_id) REFERENCES students(student_id)
        ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT fk_enroll_course
        FOREIGN KEY (course_id) REFERENCES courses(course_id)
        ON DELETE CASCADE ON UPDATE CASCADE
);

-- Audit log (used by triggers)
CREATE TABLE enrollment_log (
    log_id     INT AUTO_INCREMENT PRIMARY KEY,
    action     VARCHAR(20) NOT NULL,
    student_id INT,
    course_id  INT,
    log_time   TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    notes      VARCHAR(255)
);

-- Alias for audit_log used in advanced queries
CREATE OR REPLACE VIEW audit_log AS SELECT * FROM enrollment_log;

-- ============================================================
-- INDEXES
-- ============================================================
CREATE INDEX idx_student_email  ON students(email);
CREATE INDEX idx_course_name    ON courses(course_name);
CREATE INDEX idx_enroll_student ON enrollments(student_id);
CREATE INDEX idx_enroll_course  ON enrollments(course_id);
CREATE INDEX idx_enroll_status  ON enrollments(status);

-- ============================================================
-- TRIGGERS
-- ============================================================
DELIMITER $$

CREATE TRIGGER trg_after_enroll
AFTER INSERT ON enrollments
FOR EACH ROW
BEGIN
    INSERT INTO enrollment_log (action, student_id, course_id, notes)
    VALUES ('ENROLLED', NEW.student_id, NEW.course_id,
            CONCAT('Status set to: ', NEW.status));
END$$

CREATE TRIGGER trg_after_unenroll
AFTER DELETE ON enrollments
FOR EACH ROW
BEGIN
    INSERT INTO enrollment_log (action, student_id, course_id, notes)
    VALUES ('DROPPED', OLD.student_id, OLD.course_id,
            CONCAT('Previous status was: ', OLD.status));
END$$

CREATE TRIGGER trg_before_course_insert
BEFORE INSERT ON courses
FOR EACH ROW
BEGIN
    IF TRIM(NEW.course_name) = '' THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Course name cannot be empty.';
    END IF;
    SET NEW.course_name = CONCAT(
        UPPER(LEFT(TRIM(NEW.course_name), 1)),
        SUBSTR(TRIM(NEW.course_name), 2)
    );
END$$

CREATE TRIGGER trg_after_student_insert
AFTER INSERT ON students
FOR EACH ROW
BEGIN
    INSERT INTO enrollment_log (action, student_id, course_id, notes)
    VALUES ('STUDENT_ADDED', NEW.student_id, NULL,
            CONCAT('New student registered: ', NEW.name));
END$$

DELIMITER ;

-- ============================================================
-- FUNCTIONS
-- ============================================================
DELIMITER $$

CREATE FUNCTION fn_student_course_count(p_student_id INT)
RETURNS INT
READS SQL DATA
DETERMINISTIC
BEGIN
    DECLARE v_count INT;
    SELECT COUNT(*) INTO v_count
    FROM enrollments
    WHERE student_id = p_student_id AND status = 'Active';
    RETURN v_count;
END$$

CREATE FUNCTION fn_course_revenue(p_course_id INT)
RETURNS DECIMAL(12,2)
READS SQL DATA
DETERMINISTIC
BEGIN
    DECLARE v_revenue DECIMAL(12,2) DEFAULT 0;
    SELECT COALESCE(c.fee * COUNT(e.enrollment_id), 0) INTO v_revenue
    FROM courses c
    LEFT JOIN enrollments e
        ON c.course_id = e.course_id AND e.status != 'Dropped'
    WHERE c.course_id = p_course_id
    GROUP BY c.course_id, c.fee;
    RETURN COALESCE(v_revenue, 0);
END$$

DELIMITER ;

-- ============================================================
-- STORED PROCEDURES
-- ============================================================
DELIMITER $$

CREATE PROCEDURE sp_enroll_student(
    IN  p_student_id INT,
    IN  p_course_id  INT,
    IN  p_date       DATE,
    OUT p_message    VARCHAR(200)
)
BEGIN
    DECLARE v_exists INT DEFAULT 0;
    SELECT COUNT(*) INTO v_exists
    FROM enrollments
    WHERE student_id = p_student_id AND course_id = p_course_id;
    IF v_exists > 0 THEN
        SET p_message = 'ERROR: Student already enrolled in this course.';
    ELSE
        INSERT INTO enrollments (student_id, course_id, enrollment_date, status)
        VALUES (p_student_id, p_course_id, p_date, 'Active');
        SET p_message = 'SUCCESS: Student enrolled successfully.';
    END IF;
END$$

CREATE PROCEDURE sp_get_student_report(IN p_student_id INT)
BEGIN
    SELECT student_id, name, email, phone, address, created_at
    FROM students WHERE student_id = p_student_id;

    SELECT c.course_name, c.duration, c.fee,
           e.enrollment_date, e.status, i.name AS instructor
    FROM enrollments e
    JOIN courses c ON e.course_id = c.course_id
    LEFT JOIN instructors i ON c.instructor_id = i.instructor_id
    WHERE e.student_id = p_student_id;

    SELECT COUNT(*) AS total_courses, SUM(c.fee) AS total_fees_paid
    FROM enrollments e
    JOIN courses c ON e.course_id = c.course_id
    WHERE e.student_id = p_student_id AND e.status != 'Dropped';
END$$

CREATE PROCEDURE sp_course_summary()
BEGIN
    SELECT c.course_id, c.course_name, c.duration, c.fee,
           COALESCE(i.name,'Unassigned') AS instructor_name,
           COUNT(e.enrollment_id)        AS total_enrolled,
           fn_course_revenue(c.course_id) AS total_revenue
    FROM courses c
    LEFT JOIN instructors i ON c.instructor_id = i.instructor_id
    LEFT JOIN enrollments e ON c.course_id = e.course_id
    GROUP BY c.course_id, c.course_name, c.duration, c.fee, i.name
    ORDER BY total_enrolled DESC;
END$$

CREATE PROCEDURE sp_drop_enrollment(
    IN  p_enrollment_id INT,
    OUT p_message       VARCHAR(200)
)
BEGIN
    DECLARE v_exists INT DEFAULT 0;
    SELECT COUNT(*) INTO v_exists
    FROM enrollments WHERE enrollment_id = p_enrollment_id;
    IF v_exists = 0 THEN
        SET p_message = 'ERROR: Enrollment not found.';
    ELSE
        DELETE FROM enrollments WHERE enrollment_id = p_enrollment_id;
        SET p_message = 'SUCCESS: Enrollment removed.';
    END IF;
END$$

DELIMITER ;

-- ============================================================
-- VIEWS
-- ============================================================

CREATE VIEW vw_enrollment_details AS
SELECT e.enrollment_id,
       s.student_id, s.name AS student_name, s.email AS student_email,
       c.course_id, c.course_name, c.fee, c.duration,
       COALESCE(i.name,'Unassigned') AS instructor_name,
       e.enrollment_date, e.status
FROM enrollments e
JOIN students    s ON e.student_id    = s.student_id
JOIN courses     c ON e.course_id     = c.course_id
LEFT JOIN instructors i ON c.instructor_id = i.instructor_id;

CREATE VIEW vw_course_instructor AS
SELECT c.course_id, c.course_name, c.duration, c.fee,
       COALESCE(i.name,           'Unassigned') AS instructor_name,
       COALESCE(i.specialization, 'N/A')        AS specialization,
       i.email AS instructor_email
FROM courses c
LEFT JOIN instructors i ON c.instructor_id = i.instructor_id;

CREATE VIEW vw_student_summary AS
SELECT s.student_id, s.name, s.email, s.phone,
       COUNT(e.enrollment_id)                                   AS total_enrollments,
       SUM(CASE WHEN e.status = 'Active'    THEN 1 ELSE 0 END) AS active_courses,
       SUM(CASE WHEN e.status = 'Completed' THEN 1 ELSE 0 END) AS completed_courses,
       SUM(CASE WHEN e.status = 'Dropped'   THEN 1 ELSE 0 END) AS dropped_courses
FROM students s
LEFT JOIN enrollments e ON s.student_id = e.student_id
GROUP BY s.student_id, s.name, s.email, s.phone;

CREATE VIEW vw_revenue_by_course AS
SELECT c.course_id, c.course_name,
       c.fee AS fee_per_student,
       COUNT(e.enrollment_id)                                    AS enrolled_count,
       c.fee * COUNT(e.enrollment_id)                            AS gross_revenue,
       SUM(CASE WHEN e.status='Dropped' THEN c.fee ELSE 0 END)  AS lost_revenue
FROM courses c
LEFT JOIN enrollments e ON c.course_id = e.course_id
GROUP BY c.course_id, c.course_name, c.fee;

-- ============================================================
-- SAMPLE DATA
-- ============================================================
INSERT INTO admins (username, password, email) VALUES
('admin',   'admin123',   'admin@lcms.com'),
('manager', 'manager123', 'manager@lcms.com');

-- Students now have a password column for student login
INSERT INTO students (name, email, phone, address, password) VALUES
('Aarav Sharma', 'aarav@example.com', '9876543210', 'Bangalore, Karnataka', 'student123'),
('Priya Mehta',  'priya@example.com', '9845012345', 'Mumbai, Maharashtra',  'student123'),
('Ravi Kumar',   'ravi@example.com',  '9900112233', 'Chennai, Tamil Nadu',   'student123'),
('Sneha Patil',  'sneha@example.com', '9812345678', 'Pune, Maharashtra',     'student123'),
('Arjun Nair',   'arjun@example.com', '9887766554', 'Kochi, Kerala',         'student123'),
('Divya Reddy',  'divya@example.com', '9765432198', 'Hyderabad, Telangana',  'student123'),
('Karan Singh',  'karan@example.com', '9654321987', 'Delhi, Delhi',          'student123'),
('Meera Joshi',  'meera@example.com', '9543219876', 'Jaipur, Rajasthan',     'student123');

INSERT INTO instructors (name, email, phone, specialization) VALUES
('Dr. Suresh Rao',    'suresh@lcms.com',  '9111122233', 'Web Development'),
('Prof. Anita Verma', 'anita@lcms.com',   '9222233344', 'Data Science'),
('Mr. Rahul Gupta',   'rahul@lcms.com',   '9333344455', 'Cybersecurity'),
('Ms. Kavitha Iyer',  'kavitha@lcms.com', '9444455566', 'Mobile App Development'),
('Dr. Vinod Pillai',  'vinod@lcms.com',   '9555566677', 'Cloud Computing');

INSERT INTO courses (course_name, duration, fee, instructor_id) VALUES
('Full stack web development',   '6 Months', 25000.00, 1),
('Python for data science',      '3 Months', 15000.00, 2),
('Ethical hacking basics',       '2 Months', 12000.00, 3),
('Android app development',      '4 Months', 18000.00, 4),
('Aws cloud fundamentals',       '2 Months', 10000.00, 5),
('React js crash course',        '45 Hours',  8000.00, 1),
('Machine learning with python', '5 Months', 22000.00, 2),
('Ios app development',          '4 Months', 20000.00, 4);

INSERT INTO enrollments (student_id, course_id, enrollment_date, status) VALUES
(1, 1, '2024-01-10', 'Active'),
(1, 6, '2024-02-05', 'Active'),
(2, 2, '2024-01-15', 'Active'),
(3, 3, '2024-01-20', 'Completed'),
(4, 4, '2024-02-01', 'Active'),
(5, 5, '2024-02-10', 'Active'),
(6, 7, '2024-02-15', 'Active'),
(7, 1, '2024-03-01', 'Active'),
(8, 2, '2024-03-05', 'Dropped'),
(3, 5, '2024-03-10', 'Active'),
(2, 6, '2024-03-12', 'Active'),
(4, 7, '2024-03-15', 'Active');

-- ============================================================
-- END OF FILE
-- ============================================================
