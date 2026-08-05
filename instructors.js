const instructors = [];

const form = document.getElementById("instructorForm");
const tableBody = document.getElementById("instructorTableBody");

// Submit Form
form.addEventListener("submit", function(e) {

  e.preventDefault();

  const instructor = {
    id: Date.now(),
    name: document.getElementById("name").value,
    email: document.getElementById("email").value,
    phone: document.getElementById("phone").value,
    specialization: document.getElementById("specialization").value
  };

  // Validation
  if (!instructor.name || !instructor.email) {
    alert("Name and Email are required");
    return;
  }

  instructors.push(instructor);

  renderInstructors();

  form.reset();

});

// Render Table
function renderInstructors() {

  tableBody.innerHTML = "";

  instructors.forEach((instructor, index) => {

    const row = document.createElement("tr");

    row.innerHTML = `
      <td>${index + 1}</td>

      <td>
        <strong>${instructor.name}</strong>
      </td>

      <td>${instructor.email}</td>

      <td>${instructor.phone || "-"}</td>

      <td>
        ${
          instructor.specialization
            ? `<span class="badge">${instructor.specialization}</span>`
            : "-"
        }
      </td>

      <td>
        <button onclick="deleteInstructor(${instructor.id})">
          Delete
        </button>
      </td>
    `;

    tableBody.appendChild(row);

  });

}

// Delete Instructor
function deleteInstructor(id) {

  const index = instructors.findIndex(
    instructor => instructor.id === id
  );

  if (index !== -1) {

    instructors.splice(index, 1);

    renderInstructors();

  }

}