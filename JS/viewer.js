/*
Name of Group Members:
Jajuan Brown (2504721)
Jordon Cameron (2507369)
Mowaine Spaulding (2504345)
Raeshana Brown (2505929)
Shanoy Smellie (2504660)
Zaid Burrell (2505162)

viewer.js - read-only search and reports
Load after database.js, auth.js and calculations.js.
This file only reads saved data. It never saves anything.
*/

var viewerStudents = readList("students");
var viewerGrades = readList("grades");
var viewerPayments = readList("payments");

//Called by <body onload>
function startViewer() {
  var user = checkAccess(["viewer"]);

  if (user == null) {
    return;
  }

  //Fill the report filters
  var formOptions = "<option value=''>All Forms</option>";

  for (var i = 0; i < formValues.length; i++) {
    formOptions = formOptions + "<option value='" + formValues[i] + "'>Form " + formLabels[i] + "</option>";
  }

  var subjectOptions = "<option value=''>All Subjects</option>";

  for (var j = 0; j < subjectList.length; j++) {
    subjectOptions = subjectOptions + "<option value='" + subjectList[j] + "'>" + subjectList[j] + "</option>";
  }

  document.getElementById("reportForm").innerHTML = formOptions;
  document.getElementById("reportSubject").innerHTML = subjectOptions;

  runSearch();
  buildReports();
}

//---------- Search ----------

//Lists active students that match the search box and status filter
function runSearch() {
  var search = document.getElementById("searchInput").value.trim().toLowerCase();
  var statusFilter = document.getElementById("statusFilter").value;
  var rows = "";

  for (var i = 0; i < viewerStudents.length; i++) {
    var s = viewerStudents[i];

    if (s.status == "Active") {
      var status = getPaymentStatus(s, viewerPayments);
      var matchesSearch = s.studentId.toLowerCase().indexOf(search) >= 0 || s.name.toLowerCase().indexOf(search) >= 0;
      var matchesStatus = statusFilter == "All" || statusFilter == status;

      if (matchesSearch && matchesStatus) {
        rows = rows + "<tr>";
        rows = rows + "<td>" + s.studentId + "</td>";
        rows = rows + "<td>" + safeText(s.name) + "</td>";
        rows = rows + "<td>" + getFormLabel(s.form) + "</td>";
        rows = rows + "<td>" + getOverallAverage(s.studentId, viewerGrades) + "%</td>";
        rows = rows + "<td>" + formatMoney(getBalance(s, viewerPayments)) + "</td>";
        rows = rows + "<td><span class='status-badge status-" + status.toLowerCase() + "'>" + status + "</span></td>";
        rows = rows + "<td><button type='button' onclick=\"showProfile('" + s.studentId + "')\">View</button></td>";
        rows = rows + "</tr>";
      }
    }
  }

  if (rows == "") {
    rows = "<tr><td colspan='7'>No records match your search.</td></tr>";
  }

  document.getElementById("ledgerBody").innerHTML = rows;
}

//Shows one student's personal details, grades and financial statement together
function showProfile(studentId) {
  var s = null;

  for (var i = 0; i < viewerStudents.length; i++) {
    if (viewerStudents[i].studentId == studentId) {
      s = viewerStudents[i];
    }
  }

  //Grade rows: one per subject the student has scores in
  var gradeRows = "";

  for (var j = 0; j < subjectList.length; j++) {
    var scores = getSubjectScores(studentId, subjectList[j], viewerGrades);

    if (scores.length > 0) {
      var average = getAverage(scores);
      gradeRows = gradeRows + "<tr><td>" + subjectList[j] + "</td><td>" + average + "%</td><td>" + getLetterGrade(average) + "</td></tr>";
    }
  }

  if (gradeRows == "") {
    gradeRows = "<tr><td colspan='3'>No grades yet.</td></tr>";
  }

  //Payment rows
  var paymentRows = "";

  for (var k = 0; k < viewerPayments.length; k++) {
    if (viewerPayments[k].studentId == studentId) {
      paymentRows = paymentRows + "<tr><td>" + viewerPayments[k].date + "</td><td>" + formatMoney(viewerPayments[k].amount) + "</td></tr>";
    }
  }

  if (paymentRows == "") {
    paymentRows = "<tr><td colspan='2'>No payments yet.</td></tr>";
  }

  var status = getPaymentStatus(s, viewerPayments);
  var profile = "";

  profile = profile + "<h2>Student Profile</h2>";
  profile = profile + "<p><b>ID:</b> " + s.studentId + " &nbsp; <b>Name:</b> " + safeText(s.name) + "</p>";
  profile = profile + "<p><b>Email:</b> " + safeText(s.email) + " &nbsp; <b>Phone:</b> " + safeText(s.phone) + "</p>";
  profile = profile + "<p><b>Form:</b> " + getFormLabel(s.form) + " &nbsp; <b>Class:</b> " + safeText(s.classId) + " &nbsp; <b>Cohort:</b> " + safeText(s.cohort) + " &nbsp; <b>Semester:</b> " + safeText(s.semester) + "</p>";

  profile = profile + "<h3>Grades</h3>";
  profile = profile + "<table><tr><th>Subject</th><th>Average</th><th>Grade</th></tr>" + gradeRows + "</table>";
  profile = profile + "<p><b>Overall Average:</b> " + getOverallAverage(studentId, viewerGrades) + "%</p>";

  profile = profile + "<h3>Financial Statement</h3>";
  profile = profile + "<p><b>Tuition:</b> " + formatMoney(getTuition(s)) + " &nbsp; <b>Paid:</b> " + formatMoney(getAmountPaid(studentId, viewerPayments)) + " &nbsp; <b>Balance:</b> " + formatMoney(getBalance(s, viewerPayments)) + " <span class='status-badge status-" + status.toLowerCase() + "'>" + status + "</span></p>";
  profile = profile + "<table><tr><th>Date</th><th>Amount</th></tr>" + paymentRows + "</table>";

  profile = profile + "<button type='button' onclick='closeProfile()'>Close</button>";

  document.getElementById("profile").innerHTML = profile;
  document.getElementById("profile").style.display = "block";
}

function closeProfile() {
  document.getElementById("profile").innerHTML = "";
  document.getElementById("profile").style.display = "none";
}

//---------- Reports ----------

//Works out a percentage rounded to 1 decimal place (0 if total is 0)
function getPercent(count, total) {
  if (total == 0) {
    return 0;
  }

  return Math.round((count / total) * 1000) / 10;
}

//Refills the three summary tables using the form and subject filters
function buildReports() {
  var form = document.getElementById("reportForm").value;
  var subject = document.getElementById("reportSubject").value;
  var reportStudents = [];
  var reportGrades = [];

  //Active students in the chosen form
  for (var i = 0; i < viewerStudents.length; i++) {
    if (viewerStudents[i].status == "Active" && (form == "" || viewerStudents[i].form == form)) {
      reportStudents.push(viewerStudents[i]);
    }
  }

  //Their grades in the chosen subject
  for (var j = 0; j < viewerGrades.length; j++) {
    for (var k = 0; k < reportStudents.length; k++) {
      if (viewerGrades[j].studentId == reportStudents[k].studentId && (subject == "" || viewerGrades[j].module == subject)) {
        reportGrades.push(viewerGrades[j]);
      }
    }
  }

  //Table 1: average score for each subject
  var subjectRows = "";

  for (var a = 0; a < subjectList.length; a++) {
    if (subject == "" || subjectList[a] == subject) {
      var scores = [];

      for (var b = 0; b < reportGrades.length; b++) {
        if (reportGrades[b].module == subjectList[a]) {
          scores.push(reportGrades[b].score);
        }
      }

      var average = getAverage(scores);
      var letter = "-";

      if (scores.length > 0) {
        letter = getLetterGrade(average);
      }

      subjectRows = subjectRows + "<tr><td>" + subjectList[a] + "</td><td>" + scores.length + "</td><td>" + average + "%</td><td>" + letter + "</td></tr>";
    }
  }

  document.getElementById("subjectReport").innerHTML = subjectRows;

  //Table 2: how many scores fall in each letter grade
  var letters = ["A", "B", "C", "D", "F"];
  var gradeRows = "";

  for (var c = 0; c < letters.length; c++) {
    var count = 0;

    for (var d = 0; d < reportGrades.length; d++) {
      if (getLetterGrade(reportGrades[d].score) == letters[c]) {
        count++;
      }
    }

    gradeRows = gradeRows + "<tr><td>" + letters[c] + "</td><td>" + count + "</td><td>" + getPercent(count, reportGrades.length) + "%</td></tr>";
  }

  gradeRows = gradeRows + "<tr><td><b>Total</b></td><td><b>" + reportGrades.length + "</b></td><td></td></tr>";

  document.getElementById("gradeReport").innerHTML = gradeRows;

  //Table 3: fee status of the chosen students
  var statuses = ["Paid", "Pending", "Outstanding"];
  var feeRows = "";

  for (var e = 0; e < statuses.length; e++) {
    var statusCount = 0;

    for (var f = 0; f < reportStudents.length; f++) {
      if (getPaymentStatus(reportStudents[f], viewerPayments) == statuses[e]) {
        statusCount++;
      }
    }

    feeRows = feeRows + "<tr><td><span class='status-badge status-" + statuses[e].toLowerCase() + "'>" + statuses[e] + "</span></td><td>" + statusCount + "</td><td>" + getPercent(statusCount, reportStudents.length) + "%</td></tr>";
  }

  feeRows = feeRows + "<tr><td><b>Total</b></td><td><b>" + reportStudents.length + "</b></td><td></td></tr>";

  document.getElementById("feeReport").innerHTML = feeRows;
}
