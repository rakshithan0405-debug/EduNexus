// SAMPLE DATA

const students = [
  { id: 1, name: "Rahul" },
  { id: 2, name: "Priya" },
  { id: 3, name: "Kiran" }
];

const instructors = [
  { id: 1, name: "Arun Mehta" },
  { id: 2, name: "Sneha Kapoor" }
];

const courses = [
  {
    id: 1,
    course_name: "Web Development",
    duration: "12 Weeks",
    fee: 25000
  },

  {
    id: 2,
    course_name: "Python Programming",
    duration: "10 Weeks",
    fee: 18000
  }
];

const enrollments = [

  {
    id: 1,
    student_id: 1,
    course_id: 1,
    enrollment_date: "2026-05-10"
  },

  {
    id: 2,
    student_id: 2,
    course_id: 2,
    enrollment_date: "2026-05-11"
  }

];


// COUNTS

document.getElementById("studentCount").textContent =
  students.length;

document.getElementById("instructorCount").textContent =
  instructors.length;

document.getElementById("courseCount").textContent =
  courses.length;

document.getElementById("enrollmentCount").textContent =
  enrollments.length;


// RECENT ENROLLMENTS

const recentEnrollments =
  document.getElementById("recentEnrollments");

enrollments
  .slice(-5)
  .reverse()
  .forEach((enrollment) => {

    const student =
      students.find(
        s => s.id === enrollment.student_id
      );

    const course =
      courses.find(
        c => c.id === enrollment.course_id
      );

    const li =
      document.createElement("li");

    li.className = "list-item";

    li.innerHTML = `

      <div>

        <strong>
          ${student ? student.name : "Unknown"}
        </strong>

        <div class="small-text">
          ${course ? course.course_name : "-"}
        </div>

      </div>

      <span class="small-text">
        ${enrollment.enrollment_date}
      </span>

    `;

    recentEnrollments.appendChild(li);

  });


// POPULAR COURSES

const popularCourses =
  document.getElementById("popularCourses");

courses.forEach((course) => {

  const count =
    enrollments.filter(
      e => e.course_id === course.id
    ).length;

  const li =
    document.createElement("li");

  li.className = "list-item";

  li.innerHTML = `

    <div>

      <strong>
        ${course.course_name}
      </strong>

      <div class="small-text">

        ${course.duration}

        · ₹${course.fee.toLocaleString()}

      </div>

    </div>

    <span class="badge">

      ${count} enrolled

    </span>

  `;

  popularCourses.appendChild(li);

});