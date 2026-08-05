const instructors = [
  { id: 1, name: "John Doe" },
  { id: 2, name: "Priya Sharma" },
  { id: 3, name: "Rahul Kumar" }
];

const courses = [];

const form = document.getElementById("courseForm");
const cardsContainer = document.getElementById("courseCards");
const tableBody = document.getElementById("courseTableBody");
const instructorSelect = document.getElementById("instructor_id");

// Load instructors into dropdown
function loadInstructors() {
  instructors.forEach((ins) => {
    const option = document.createElement("option");
    option.value = ins.id;
    option.textContent = ins.name;
    instructorSelect.appendChild(option);
  });
}

// Add course
form.addEventListener("submit", function (e) {
  e.preventDefault();

  const course = {
    id: Date.now(),
    course_name: document.getElementById("course_name").value,
    duration: document.getElementById("duration").value,
    fee: document.getElementById("fee").value,
    description: document.getElementById("description").value,
    instructor_id: document.getElementById("instructor_id").value
  };

  courses.push(course);

  renderCourses();
  form.reset();
});

// Render all courses
function renderCourses() {
  cardsContainer.innerHTML = "";
  tableBody.innerHTML = "";

  courses.forEach((course, index) => {
    const instructor = instructors.find(
      (i) => i.id == course.instructor_id
    );

    // Card View
    const card = document.createElement("div");
    card.className = "course-card";

    card.innerHTML = `
      <div class="banner"></div>
      <h3>${course.course_name}</h3>
      <p>${course.description || "No description"}</p>

      <div class="info-row">
        <span>${course.duration || "-"}</span>
        <span>₹${course.fee || "-"}</span>
      </div>

      <div class="bottom-row">
        <span>${instructor ? instructor.name : "Unassigned"}</span>
        <button onclick="deleteCourse(${course.id})">Delete</button>
      </div>
    `;

    cardsContainer.appendChild(card);

    // Table View
    const row = document.createElement("tr");

    row.innerHTML = `
      <td>${index + 1}</td>
      <td>${course.course_name}</td>
      <td>${course.duration || "-"}</td>
      <td>₹${course.fee || "-"}</td>
      <td>${instructor ? instructor.name : "-"}</td>
      <td>
        <button onclick="deleteCourse(${course.id})">Delete</button>
      </td>
    `;

    tableBody.appendChild(row);
  });
}

// Delete Course
function deleteCourse(id) {
  const index = courses.findIndex((c) => c.id === id);

  if (index !== -1) {
    courses.splice(index, 1);
    renderCourses();
  }
}

loadInstructors();