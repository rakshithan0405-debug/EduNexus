const API_URL = "http://localhost:3000/api/students";
async function loadStudents() {

  const response = await fetch(API_URL);

  const students = await response.json();

  renderStudents(students);

}

const form = document.getElementById("studentForm");
const tableBody = document.getElementById("studentTableBody");

// Add Student
form.addEventListener("submit", async function(e) {

  e.preventDefault();

  const student = {

    name: document.getElementById("name").value,

    email: document.getElementById("email").value,

    phone: document.getElementById("phone").value,

    address: document.getElementById("address").value

  };

  await fetch(API_URL, {

    method: "POST",

    headers: {
      "Content-Type": "application/json"
    },

    body: JSON.stringify(student)

  });

  form.reset();

  loadStudents();

});

// Render Students
function renderStudents(students) {

  tableBody.innerHTML = "";

  students.forEach((student, index) => {

    const row = document.createElement("tr");

    row.innerHTML = `
      <td>${index + 1}</td>

      <td>
        <strong>${student.name}</strong>
      </td>

      <td>${student.email}</td>

      <td>${student.phone || "-"}</td>

      <td>${student.address || "-"}</td>

      <td>
        <button onclick="deleteStudent(${student.id})">
          Delete
        </button>
      </td>
    `;

    tableBody.appendChild(row);

  });

}

// Delete Student
function deleteStudent(id) {

  const index = students.findIndex(
    student => student.id === id
  );

  if (index !== -1) {

    students.splice(index, 1);

    renderStudents();

  }

}
loadStudents();