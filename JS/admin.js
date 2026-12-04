/*
Name of Group Members:
Jajuan Brown (2504721)
Jordon Cameron (2507369)
Mowaine Spaulding (2504345)
Raeshana Brown (2505929)
Shanoy Smellie (2504660)
Zaid Burrell (2505162)
*/

//Getting Items from localStorage
const students = JSON.parse(localStorage.getItem("students")) || [];

const grades = JSON.parse(localStorage.getItem("grades")) || [];

const payments = JSON.parse(localStorage.getItem("payments")) || [];

//Event Listeners for buttons
document.getElementById("studentForm").addEventListener("submit", saveStudent);

document.getElementById("enrol-button").addEventListener("click", assignEnrollment);

document.getElementById("grade-button").addEventListener("click", saveGrade);

//Save Student
function saveStudent(event) {
  event.preventDefault();


  //Getting Student Info
  const studentId = document.getElementById("studentId").value;

  const name = document.getElementById("name").value.trim();

  const dob = document.getElementById("dob").value;

  const email = document.getElementById("email").value.trim();

  const phone = document.getElementById("phone").value.trim();

  const form = document.getElementById("form").value;

  const status = document.getElementById("status").value;

  //Validation Sequences
  if (name === "" || dob === "" || email === "" || phone === "" || form === "" || status === "") {
  alert("All required fields must be completed.");
  return;
}

  const existing = students.find(student =>
    student.name.toLowerCase() === name.toLowerCase() &&
    student.dob === dob &&
    student.studentId !== studentId
  );

  if (existing) {
    alert("Student already exists");
    return;
  }

  if (studentId === "") {
    createStudent(name, dob, email, phone, form, status);
  }
  else {
    updateStudent(
      studentId,
      name,
      dob,
      email,
      phone,
      form,
      status
    );
  }


  loadStudents();
  populateStudentDropdowns();
  updateCount();
  document.getElementById("studentForm").reset();
}

//Finds the highest STU number used so far and adds 1
function getNextStudentId() {
  let highest = 0;

  students.forEach(student => {
    const number = Number(student.studentId.replace("STU", ""));

    if (number > highest) {
      highest = number;
    }
  });

  return `STU${highest + 1}`;
}

//Creating Student
function createStudent(
  name,
  dob,
  email,
  phone,
  form,
  status
) {
  //Student Object
  const student = {
    //Creating custom student ID (one higher than the highest ID used,
    //so deleting a student never makes two students share an ID)
    studentId: getNextStudentId(),
    name: name,
    dob: dob,
    email: email,
    phone: phone,
    form: form,
    status: status,

    enrollments: []
  };

  students.push(student);

  saveData();
}

function updateStudent(
  id,
  name,
  dob,
  email,
  phone,
  form,
  status
) {
  const student =
    students.find(student =>
      student.studentId === id
    );

  if (!student) {
    return;
  }

  student.name = name;
  student.dob = dob;
  student.email = email;
  student.phone = phone;
  student.form = form;
  student.status = status;

  saveData();
}

//Loading Students for Display
function loadStudents() {
  const tableBody =
    document.getElementById("studentTableBody");

  tableBody.innerHTML = "";

  const formNames = {
    first: "1",
    second: "2",
    third: "3",
    fourth: "4",
    fifth: "5",
    "sixth-one": "6A",
    "sixth-two": "6B"
  };

  students.forEach(student => {
    tableBody.innerHTML += `
        <tr>
            <td>${student.studentId}</td>
            <td>${student.name}</td>
            <td>${student.dob}</td>
            <td>${student.email}</td>
            <td>${formNames[student.form]}</td>
            <td>${student.status}</td>

            <td>
                <button class="edit-button" onclick="editStudent('${student.studentId}')">Edit</button>

                <button class="del-button" onclick="deleteStudent('${student.studentId}')"> Delete</button>
            </td>
        </tr>
        `;
  });
}

//Edit Student Info
function editStudent(id) {
  const student =
    students.find(student =>
      student.studentId === id
    );

  document.getElementById("studentId").value =
    student.studentId;

  document.getElementById("name").value =
    student.name;

  document.getElementById("dob").value =
    student.dob;

  document.getElementById("email").value =
    student.email;

  document.getElementById("phone").value =
    student.phone;

  document.getElementById("form").value =
    student.form;

  document.getElementById("status").value =
    student.status;
}

//Deleting Student
function deleteStudent(id) {
  const confirmed =
    confirm(
      "Delete this student?"
    );

  if (!confirmed) {
    return;
  }

  const studentIndex = students.findIndex(student => student.studentId === id);

  students.splice(studentIndex, 1);

  const newGrades = grades.filter(grade => grade.studentId !== id);

  const newPayments = payments.filter(payment => payment.studentId !== id);

  localStorage.setItem("grades", JSON.stringify(newGrades));

  localStorage.setItem("payments", JSON.stringify(newPayments));

  saveData();

  loadStudents();
  populateStudentDropdowns();
  updateCount();
}

//For the ID dropdowns
function populateStudentDropdowns() {
  const enrollmentDropdown = document.getElementById("enrollmentStudent");
  const gradeDropdown = document.getElementById("gradeStudent");

  enrollmentDropdown.innerHTML = '<option value="">Select Student</option>';
  gradeDropdown.innerHTML = '<option value="">Select Student</option>';

  students.forEach(student => {
    enrollmentDropdown.innerHTML += `<option value="${student.studentId}">${student.name}</option>`;

    //Only active students receive grades
    if (student.status === "Active") {
      gradeDropdown.innerHTML += `<option value="${student.studentId}">${student.name}</option>`;
    }
  });
}

// Enrollment
function assignEnrollment() {
  const studentId = document.getElementById("enrollmentStudent").value;

  const form = document.getElementById("class").value;

  const cohort = document.getElementById("cohort").value;

  const semester = document.getElementById("semester").value;

  const student = students.find(student =>
    student.studentId === studentId
  );

  // Validation
  if (!student || !form || !cohort || !semester) {
    alert("Please complete all enrollment fields.");
    return;
  }

  // Initialize enrollments
  if (!Array.isArray(student.enrollments)) {
    student.enrollments = [];
  }

  // Check for duplicate enrollment
  const alreadyEnrolled = student.enrollments.some(enrollment =>
    enrollment.form === form &&
    enrollment.cohort === cohort &&
    enrollment.semester === semester
  );

  if (alreadyEnrolled) {
    alert("This student is already enrolled in this form, cohort and semester.");
    return;
  }

  // Add enrollment
  student.enrollments.push({
    form: form,
    cohort: cohort,
    semester: semester
  });

  saveData();

  alert("Enrollment added successfully.");
}


//Saving Grades (updates the score if this grade already exists)
function saveGrade() {
  const studentId = document.getElementById("gradeStudent").value;
  const module = document.getElementById("module").value;
  const assessment = document.getElementById("assessment").value;
  const scoreText = document.getElementById("grade").value;
  const score = Number(scoreText);

  //Validation
  if (studentId === "" || module === "" || assessment === "" || scoreText === "") {
    alert("Please choose a student, subject and assessment, and enter a score.");
    return;
  }

  if (score < 0 || score > 100) {
    alert("Score must be between 0 and 100.");
    return;
  }

  const existing = grades.find(grade =>
    grade.studentId === studentId &&
    grade.module === module &&
    grade.assessment === assessment
  );

  if (existing) {
    existing.score = score;
  }
  else {
    grades.push({
      gradeId: Date.now(),
      studentId: studentId,
      module: module,
      assessment: assessment,
      score: score
    });
  }

  localStorage.setItem("grades", JSON.stringify(grades));

  document.getElementById("grade").value = "";
  alert("Grade saved.");
}


//Saving All Data
function saveData() {
  localStorage.setItem("students", JSON.stringify(students));
}

function updateCount() {
  document.getElementById("student-count").textContent = students.length;

  const activeStudents = students.filter(student => student.status === "Active");

  document.getElementById("active-count").textContent = activeStudents.length;

  const inactiveStudents = students.filter(student => student.status === "Inactive");

  document.getElementById("inactive-count").textContent = inactiveStudents.length;
}
loadStudents();
populateStudentDropdowns();
updateCount();