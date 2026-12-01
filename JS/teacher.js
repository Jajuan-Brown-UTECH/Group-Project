/*
Name of Group Members:
Jajuan Brown (2504721)
Jordon Cameron (2507369)
Mowaine Spaulding (2504345)
Raeshana Brown (2505929)
Shanoy Smellie (2504660)
Zaid Burrell (2505162)

teacher.js - Teacher Portal
Subject filter, batch grade entry and the report card generator.
Load after calculations.js.
*/

//Reads a saved list from localStorage (empty list if nothing is saved)

function loadData(key) {
  var text = localStorage.getItem(key);

  if (text == null) {
    return [];
  }

  return JSON.parse(text);
}

//Same "students" and "grades" lists used by admin.js

var students = loadData("students");
var grades = loadData("grades");

//Students shown in the grade table right now
var loadedStudents = [];

//Changes < and > so typed names show as text, not HTML
function safeText(text) {
  text = String(text);
  text = text.split("&").join("&amp;");
  text = text.split("<").join("&lt;");
  text = text.split(">").join("&gt;");
  return text;
}

//Called by <body onload>
function startTeacher() {
  //The login page saves the user in sessionStorage as "currentUser"
  var user = JSON.parse(sessionStorage.getItem("currentUser"));

  if (user == null || user.role != "teacher") {
    window.location.replace("login.html");
    return;
  }

  document.getElementById("welcome-message").innerHTML = "Welcome, " + safeText(user.name);

  //A teacher only sees the subjects saved on their account.
  //If the account has no subject list, show every subject.
  var mySubjects = subjectList;

  if (user.subjects != null && user.subjects.length > 0) {
    mySubjects = user.subjects;
  }

  var subjectOptions = "<option value=''>Select</option>";

  for (var i = 0; i < mySubjects.length; i++) {
    subjectOptions = subjectOptions + "<option value='" + mySubjects[i] + "'>" + mySubjects[i] + "</option>";
  }

  document.getElementById("subject-choice").innerHTML = subjectOptions;

  var formOptions = "<option value=''>Select</option>";

  for (var j = 0; j < formValues.length; j++) {
    formOptions = formOptions + "<option value='" + formValues[j] + "'>Form " + formLabels[j] + "</option>";
  }

  document.getElementById("form-choice").innerHTML = formOptions;
  document.getElementById("report-form").innerHTML = formOptions;

  loadGradeTable();
}

//Clears the logged in user (Logout link)
function logout() {
  sessionStorage.removeItem("currentUser");
}

//Returns the saved grade for one student, subject and assessment (null if none)
function findGrade(studentId, subject, assessment) {
  for (var i = 0; i < grades.length; i++) {
    if (grades[i].studentId == studentId && grades[i].module == subject && grades[i].assessment == assessment) {
      return grades[i];
    }
  }

  return null;
}

//---------- Grade Entry ----------

//Runs when any of the three dropdowns change.
//Students only load once a subject, form and assessment are all chosen.
function loadGradeTable() {
  var subject = document.getElementById("subject-choice").value;
  var form = document.getElementById("form-choice").value;
  var assessment = document.getElementById("assessment-choice").value;
  var rows = "";

  loadedStudents = [];
  document.getElementById("grade-message").innerHTML = "";

  if (subject == "" || form == "" || assessment == "") {
    document.getElementById("grade-table-body").innerHTML = "<tr><td colspan='4'>Choose a subject, form and assessment</td></tr>";
    return;
  }

  //Active students in the chosen form
  for (var i = 0; i < students.length; i++) {
    if (students[i].form == form && students[i].status == "Active") {
      loadedStudents.push(students[i]);
    }
  }

  if (loadedStudents.length == 0) {
    document.getElementById("grade-table-body").innerHTML = "<tr><td colspan='4'>No active students in this form</td></tr>";
    return;
  }

  for (var j = 0; j < loadedStudents.length; j++) {
    var s = loadedStudents[j];
    var saved = findGrade(s.studentId, subject, assessment);
    var score = "";
    var letter = "-";

    //Show a score that was saved before so it can be changed
    if (saved != null) {
      score = saved.score;
      letter = getLetterGrade(saved.score);
    }

    rows = rows + "<tr>";
    rows = rows + "<td>" + s.studentId + "</td>";
    rows = rows + "<td>" + safeText(s.name) + "</td>";
    rows = rows + "<td><input type='number' id='score-" + j + "' min='0' max='100' step='0.5' value='" + score + "' oninput='showLetter(" + j + ")'></td>";
    rows = rows + "<td id='letter-" + j + "'>" + letter + "</td>";
    rows = rows + "</tr>";
  }

  document.getElementById("grade-table-body").innerHTML = rows;
}

//Shows the letter grade beside a score while the teacher types
function showLetter(row) {
  var box = document.getElementById("score-" + row);
  var letterCell = document.getElementById("letter-" + row);

  if (box.value == "") {
    letterCell.innerHTML = "-";
    box.className = "";
    return;
  }

  var score = parseFloat(box.value);

  if (score >= 0 && score <= 100) {
    letterCell.innerHTML = getLetterGrade(score);
    box.className = "";
  }
  else {
    letterCell.innerHTML = "!";
    box.className = "invalid-score";
  }
}

//Saves every score in the table at once.
//All boxes are checked first, so a bad score never leaves the class half saved.
function saveAllGrades() {
  var subject = document.getElementById("subject-choice").value;
  var assessment = document.getElementById("assessment-choice").value;
  var message = document.getElementById("grade-message");
  var badCount = 0;
  var savedCount = 0;

  if (loadedStudents.length == 0) {
    message.innerHTML = "Choose a subject, form and assessment first.";
    message.className = "message error";
    return;
  }

  //Check every box
  for (var i = 0; i < loadedStudents.length; i++) {
    var box = document.getElementById("score-" + i);
    var score = parseFloat(box.value);

    if (box.value != "" && (score < 0 || score > 100)) {
      box.className = "invalid-score";
      badCount++;
    }
  }

  if (badCount > 0) {
    message.innerHTML = badCount + " score(s) must be between 0 and 100. Nothing was saved.";
    message.className = "message error";
    return;
  }

  //Save every box that has a score
  for (var j = 0; j < loadedStudents.length; j++) {
    var value = document.getElementById("score-" + j).value;

    if (value != "") {
      var studentId = loadedStudents[j].studentId;
      var saved = findGrade(studentId, subject, assessment);

      if (saved != null) {
        saved.score = parseFloat(value);
      }
      else {
        grades.push({
          gradeId: Date.now() + j,
          studentId: studentId,
          module: subject,
          assessment: assessment,
          score: parseFloat(value)
        });
      }

      savedCount++;
    }
  }

  if (savedCount == 0) {
    message.innerHTML = "Enter at least one score before saving.";
    message.className = "message error";
    return;
  }

  localStorage.setItem("grades", JSON.stringify(grades));
  message.innerHTML = savedCount + " grade(s) saved for " + subject + " " + assessment + ".";
  message.className = "message success";
}

//---------- Report Cards ----------

//Fills the student dropdown with active students in the chosen form
function loadReportStudents() {
  var form = document.getElementById("report-form").value;
  var options = "<option value=''>Select</option>";

  for (var i = 0; i < students.length; i++) {
    if (students[i].form == form && students[i].status == "Active") {
      options = options + "<option value='" + students[i].studentId + "'>" + safeText(students[i].name) + "</option>";
    }
  }

  document.getElementById("report-student").innerHTML = options;
  document.getElementById("report-card").innerHTML = "";
}

//Works out each subject's average, grade and remark, then the overall result
function generateReport() {
  var studentId = document.getElementById("report-student").value;
  var message = document.getElementById("report-message");
  var student = null;

  for (var i = 0; i < students.length; i++) {
    if (students[i].studentId == studentId) {
      student = students[i];
    }
  }

  if (student == null) {
    message.innerHTML = "Choose a form and a student first.";
    message.className = "message error";
    document.getElementById("report-card").innerHTML = "";
    return;
  }

  message.innerHTML = "";

  var rows = "";
  var subjectCount = 0;
  var passCount = 0;

  for (var j = 0; j < subjectList.length; j++) {
    var scores = getSubjectScores(studentId, subjectList[j], grades);

    if (scores.length > 0) {
      var average = getAverage(scores);

      subjectCount++;

      if (average >= 50) {
        passCount++;
      }

      rows = rows + "<tr>";
      rows = rows + "<td>" + subjectList[j] + "</td>";
      rows = rows + "<td>" + scores.length + "</td>";
      rows = rows + "<td>" + average + "%</td>";
      rows = rows + "<td>" + getLetterGrade(average) + "</td>";
      rows = rows + "<td>" + getRemark(average) + "</td>";
      rows = rows + "</tr>";
    }
  }

  if (subjectCount == 0) {
    message.innerHTML = "No grades have been entered for " + safeText(student.name) + ".";
    message.className = "message error";
    document.getElementById("report-card").innerHTML = "";
    return;
  }

  var overall = getOverallAverage(studentId, grades);
  var report = "";

  report = report + "<h2>Report Card</h2>";
  report = report + "<p><b>Student:</b> " + safeText(student.name) + " (" + student.studentId + ")</p>";
  report = report + "<p><b>Form:</b> " + getFormLabel(student.form) + "</p>";
  report = report + "<table>";
  report = report + "<tr><th>Subject</th><th>Assessments</th><th>Average</th><th>Grade</th><th>Remark</th></tr>";
  report = report + rows;
  report = report + "</table>";
  report = report + "<p><b>Overall Average:</b> " + overall + "% (" + getLetterGrade(overall) + ")</p>";
  report = report + "<p><b>Subjects Passed:</b> " + passCount + " of " + subjectCount + "</p>";
  report = report + "<button type='button' class='print-button' onclick='window.print()'>Print Report</button>";

  document.getElementById("report-card").innerHTML = report;
}
