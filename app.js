const API = "http://localhost:3000/api";

async function request(path, method="GET", body=null){
    const res = await fetch(API+path,{
        method,
        headers:{"Content-Type":"application/json"},
        body: body?JSON.stringify(body):null
    });
    return await res.json();
}

function logout(){
    localStorage.removeItem("lcms_admin");
    location.href="login.html";
}

function requireLogin(){
    if(!localStorage.getItem("lcms_admin")){
        location.href="login.html";
    }
}

async function loadDashboard(){
    const d=await request("/dashboard");

    studentCount.textContent=d.data.total_students;
    instructorCount.textContent=d.data.total_instructors;
    courseCount.textContent=d.data.total_courses;
    enrollmentCount.textContent=d.data.total_enrollments;
}

async function renderStudents(){
    const r=await request("/students");
    content.innerHTML=`
    <h2>Students</h2>
    <table>
      <tr><th>Name</th><th>Email</th><th>Phone</th><th>Address</th></tr>
      ${r.data.map(s=>`
      <tr>
      <td>${s.name}</td>
      <td>${s.email}</td>
      <td>${s.phone||"-"}</td>
      <td>${s.address||"-"}</td>
      </tr>`).join("")}
    </table>`;
}

async function renderCourses(){
    const r=await request("/courses");
    content.innerHTML=`
    <h2>Courses</h2>
    <table>
    <tr><th>Name</th><th>Duration</th><th>Fee</th><th>Instructor</th></tr>
    ${r.data.map(c=>`
    <tr>
    <td>${c.course_name}</td>
    <td>${c.duration}</td>
    <td>₹${c.fee}</td>
    <td>${c.instructor_name||"-"}</td>
    </tr>`).join("")}
    </table>`;
}

async function renderInstructors(){
    const r=await request("/instructors");
    content.innerHTML=`
    <h2>Instructors</h2>
    <table>
    <tr><th>Name</th><th>Email</th><th>Phone</th><th>Specialization</th></tr>
    ${r.data.map(i=>`
    <tr>
    <td>${i.name}</td>
    <td>${i.email}</td>
    <td>${i.phone||"-"}</td>
    <td>${i.specialization||"-"}</td>
    </tr>`).join("")}
    </table>`;
}

async function renderEnrollments(){
    const r=await request("/enrollments");
    content.innerHTML=`
    <h2>Enrollments</h2>
    <table>
    <tr><th>Student</th><th>Course</th><th>Date</th><th>Status</th></tr>
    ${r.data.map(e=>`
    <tr>
    <td>${e.student_name}</td>
    <td>${e.course_name}</td>
    <td>${e.enrollment_date}</td>
    <td>${e.status}</td>
    </tr>`).join("")}
    </table>`;
}

function show(page){
    if(page==="students") renderStudents();
    if(page==="courses") renderCourses();
    if(page==="instructors") renderInstructors();
    if(page==="enrollments") renderEnrollments();
}

window.onload=()=>{
    if(location.pathname.includes("index")){
        requireLogin();
        loadDashboard();
    }
}