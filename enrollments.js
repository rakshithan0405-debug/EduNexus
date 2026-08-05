// Sample Data
const students = [
  { id: 1, name: "Rahul" },
  { id: 2, name: "Priya" },
  { id: 3, name: "Kiran" }
];

const courses = [
  { id: 1, course_name: "Web Development", fee: 25000 },
  { id: 2, course_name: "Python Programming", fee: 18000 },
  { id: 3, course_name: "Data Science", fee: 30000 }
];

const enrollments = [];

// Elements
const studentSelect = document.getElementById("student_id");
const courseSelect = document.getElementById("course_id");
const enrollmentDate = document.getElementById("enrollment_date");
const enrollmentForm = document.getElementById("enrollmentForm");
const tableBody = document.getElementById("enrollmentTableBody");
const errorMsg = document.getElementById("errorMsg");

// Default Date
enrollmentDate.value = new Date().toISOString().slice(0, 10);

// Load Students
function loadStudents() {
  students.forEach(student => {
    const option = document.createElement("option");
    option.value = student.id;
    option.textContent = student.name;
    studentSelect.appendChild(option);
  });
}

// Load Courses
function loadCourses() {
  courses.forEach(course => {
    const option = document.createElement("option");
    option.value = course.id;
    option.textContent = course.course_name;
    courseSelect.appendChild(option);
  });
}

// Submit Form
enrollmentForm.addEventListener("submit", function(e) {

  e.preventDefault();

  const student_id = studentSelect.value;
  const course_id = courseSelect.value;
  const enrollment_date = enrollmentDate.value;

  if (!student_id || !course_id || !enrollment_date) {
    showError("All fields are required");
    return;
  }

  const alreadyExists = enrollments.find(
    e => e.student_id == student_id && e.course_id == course_id
  );

  if (alreadyExists) {
    showError("Student already enrolled in this course");
    return;
  }

  enrollments.push({
    id: Date.now(),
    student_id,
    course_id,
    enrollment_date
  });

  hideError();

  enrollmentForm.reset();

  enrollmentDate.value = new Date().toISOString().slice(0, 10);

  renderEnrollments();

});

// Render Table
function renderEnrollments() {

  tableBody.innerHTML = "";

  enrollments.forEach((enrollment, index) => {

    const student = students.find(
      s => s.id == enrollment.student_id
    );

    const course = courses.find(
      c => c.id == enrollment.course_id
    );

    const row = document.createElement("tr");

    row.innerHTML = `
      <td>${index + 1}</td>
      <td>${student ? student.name : "-"}</td>
      <td>${course ? course.course_name : "-"}</td>
      <td>₹${course ? course.fee.toLocaleString() : "-"}</td>
      <td>${enrollment.enrollment_date}</td>
      <td>
        <button onclick="removeEnrollment(${enrollment.id})">
          Remove
        </button>
      </td>
    `;

    tableBody.appendChild(row);

  });

}

// Remove Enrollment
function removeEnrollment(id) {

  const index = enrollments.findIndex(
    e => e.id === id
  );

  if (index !== -1) {
    enrollments.splice(index, 1);
    renderEnrollments();
  }

}

// Error Handling
function showError(message) {
  errorMsg.textContent = message;
  errorMsg.classList.remove("hidden");
}

function hideError() {
  errorMsg.classList.add("hidden");
}

// Initial Load
loadStudents();
loadCourses();