/*
Name of Group Members:
Jajuan Brown (2504721)
Jordon Cameron (2507369)
Mowaine Spaulding (2504345)
Raeshana Brown (2505929)
Shanoy Smellie (2504660)
Zaid Burrell (2505162)

database.js - mock database in browser storage
Load this file first on every portal page. The first time the site opens,
it saves starting data into localStorage. After that the saved data is used,
so changes made on any page survive a refresh.
*/

//Login accounts. Teachers also list the subjects they teach.
var startingUsers = [
  { username: "admin", password: "Admin@123", role: "admin", name: "Portal Administrator", subjects: [] },
  { username: "rhenry", password: "Teach@123", role: "teacher", name: "Ms. Rhoden Henry", subjects: ["English", "Spanish"] },
  { username: "dcampbell", password: "Teach@123", role: "teacher", name: "Mr. Dwayne Campbell", subjects: ["Math"] },
  { username: "sreid", password: "Teach@123", role: "teacher", name: "Mrs. Sasha Reid", subjects: ["Information Technology"] },
  { username: "kbrown", password: "Teach@123", role: "teacher", name: "Mr. Kevin Brown", subjects: ["Social Studies"] },
  { username: "viewer", password: "View@123", role: "viewer", name: "Guidance Office", subjects: [] }
];

//Starting students (same fields admin.js saves)
var startingStudents = [
  { studentId: "STU1", name: "Ackeem Thompson", dob: "2011-03-14", email: "ackeem.t@dcstudent.edu.jm", phone: "876-555-0101", form: "third", status: "Active", classId: "3A", cohort: "2024", semester: "1" },
  { studentId: "STU2", name: "Brianna Williams", dob: "2011-07-02", email: "brianna.w@dcstudent.edu.jm", phone: "876-555-0102", form: "third", status: "Active", classId: "3A", cohort: "2024", semester: "1" },
  { studentId: "STU3", name: "Chevon Grant", dob: "2011-11-20", email: "chevon.g@dcstudent.edu.jm", phone: "876-555-0103", form: "third", status: "Active", classId: "3B", cohort: "2024", semester: "1" },
  { studentId: "STU4", name: "Danielle Morgan", dob: "2009-01-09", email: "danielle.m@dcstudent.edu.jm", phone: "876-555-0104", form: "fifth", status: "Active", classId: "5A", cohort: "2022", semester: "1" },
  { studentId: "STU5", name: "Ethan Clarke", dob: "2009-05-30", email: "ethan.c@dcstudent.edu.jm", phone: "876-555-0105", form: "fifth", status: "Active", classId: "5A", cohort: "2022", semester: "1" },
  { studentId: "STU6", name: "Fiona Bailey", dob: "2013-09-12", email: "fiona.b@dcstudent.edu.jm", phone: "876-555-0106", form: "first", status: "Active", classId: "1C", cohort: "2026", semester: "1" },
  { studentId: "STU7", name: "Gavin Stewart", dob: "2008-02-17", email: "gavin.s@dcstudent.edu.jm", phone: "876-555-0107", form: "sixth-one", status: "Active", classId: "6A1", cohort: "2025", semester: "1" },
  { studentId: "STU8", name: "Hannah Lewis", dob: "2012-04-25", email: "hannah.l@dcstudent.edu.jm", phone: "876-555-0108", form: "second", status: "Active", classId: "2B", cohort: "2025", semester: "1" },
  { studentId: "STU9", name: "Isaiah Reid", dob: "2010-08-03", email: "isaiah.r@dcstudent.edu.jm", phone: "876-555-0109", form: "fourth", status: "Active", classId: "4A", cohort: "2023", semester: "1" },
  { studentId: "STU10", name: "Jada Francis", dob: "2013-12-01", email: "jada.f@dcstudent.edu.jm", phone: "876-555-0110", form: "first", status: "Active", classId: "1A", cohort: "2026", semester: "1" },
  { studentId: "STU11", name: "Kemar Ellis", dob: "2007-10-19", email: "kemar.e@dcstudent.edu.jm", phone: "876-555-0111", form: "sixth-two", status: "Active", classId: "6B1", cohort: "2024", semester: "1" },
  { studentId: "STU12", name: "Leah Campbell", dob: "2010-06-08", email: "leah.c@dcstudent.edu.jm", phone: "876-555-0112", form: "fourth", status: "Inactive", classId: "4B", cohort: "2023", semester: "1" }
];

//Starting grades (module = subject name)
var startingGrades = [
  { gradeId: 1, studentId: "STU1", module: "Math", assessment: "Test 1", score: 78 },
  { gradeId: 2, studentId: "STU1", module: "English", assessment: "Test 1", score: 84 },
  { gradeId: 3, studentId: "STU1", module: "Spanish", assessment: "Test 1", score: 69 },
  { gradeId: 4, studentId: "STU2", module: "Math", assessment: "Test 1", score: 65 },
  { gradeId: 5, studentId: "STU2", module: "English", assessment: "Test 1", score: 88 },
  { gradeId: 6, studentId: "STU2", module: "Spanish", assessment: "Test 1", score: 91 },
  { gradeId: 7, studentId: "STU3", module: "Math", assessment: "Test 1", score: 47 },
  { gradeId: 8, studentId: "STU3", module: "English", assessment: "Test 1", score: 58 },
  { gradeId: 9, studentId: "STU4", module: "Social Studies", assessment: "Test 1", score: 76 },
  { gradeId: 10, studentId: "STU4", module: "Math", assessment: "Test 1", score: 82 },
  { gradeId: 11, studentId: "STU5", module: "Information Technology", assessment: "Test 1", score: 95 },
  { gradeId: 12, studentId: "STU5", module: "English", assessment: "Test 1", score: 61 },
  { gradeId: 13, studentId: "STU6", module: "Math", assessment: "Test 1", score: 73 },
  { gradeId: 14, studentId: "STU7", module: "English", assessment: "Test 1", score: 79 },
  { gradeId: 15, studentId: "STU8", module: "Social Studies", assessment: "Test 1", score: 54 },
  { gradeId: 16, studentId: "STU9", module: "Information Technology", assessment: "Test 1", score: 88 },
  { gradeId: 17, studentId: "STU9", module: "Math", assessment: "Test 1", score: 42 },
  { gradeId: 18, studentId: "STU10", module: "English", assessment: "Test 1", score: 90 },
  { gradeId: 19, studentId: "STU11", module: "Spanish", assessment: "Test 1", score: 66 }
];

//Starting payments
var startingPayments = [
  { paymentId: 1, studentId: "STU1", amount: 25000, date: "2026-09-02" },
  { paymentId: 2, studentId: "STU2", amount: 10000, date: "2026-09-05" },
  { paymentId: 3, studentId: "STU4", amount: 27500, date: "2026-08-28" },
  { paymentId: 4, studentId: "STU5", amount: 15000, date: "2026-09-10" },
  { paymentId: 5, studentId: "STU7", amount: 32000, date: "2026-09-01" },
  { paymentId: 6, studentId: "STU8", amount: 12500, date: "2026-09-15" },
  { paymentId: 7, studentId: "STU10", amount: 25000, date: "2026-08-30" },
  { paymentId: 8, studentId: "STU11", amount: 8000, date: "2026-10-03" }
];

//Yearly tuition in Jamaican dollars for each form value used in admin.html
var feeForms = ["first", "second", "third", "fourth", "fifth", "sixth-one", "sixth-two"];
var feeAmounts = [25000, 25000, 25000, 27500, 27500, 32000, 32000];

//---------- Reading and saving ----------
//Reads a saved list. localStorage only holds text, so JSON.parse turns it back into an array.
function readList(key) {
  var text = localStorage.getItem(key);

  if (text == null) {
    return [];
  }

  return JSON.parse(text);
}

//Saves a list as text
function writeList(key, list) {
  localStorage.setItem(key, JSON.stringify(list));
}

//Saves the starting list only if nothing is saved under that key yet
function seedList(key, startingList) {
  if (localStorage.getItem(key) == null) {
    writeList(key, startingList);
  }
}

//---------- Money ----------
//Yearly tuition for a student's form
function getTuition(student) {
  for (var i = 0; i < feeForms.length; i++) {
    if (feeForms[i] == student.form) {
      return feeAmounts[i];
    }
  }

  return 0;
}

//Total of every payment a student has made
function getAmountPaid(studentId, payments) {
  var total = 0;

  for (var i = 0; i < payments.length; i++) {
    if (payments[i].studentId == studentId) {
      total = total + payments[i].amount;
    }
  }

  return total;
}

function getBalance(student, payments) {
  return getTuition(student) - getAmountPaid(student.studentId, payments);
}

//Paid = nothing owed, Pending = part paid, Outstanding = nothing paid
function getPaymentStatus(student, payments) {
  if (getBalance(student, payments) <= 0) {
    return "Paid";
  }
  else if (getAmountPaid(student.studentId, payments) > 0) {
    return "Pending";
  }
  else {
    return "Outstanding";
  }
}

//Shows money with 2 decimal places, e.g. J$25000.00
function formatMoney(amount) {
  return "J$" + amount.toFixed(2);
}

//Changes < and > so typed text shows as text and is never treated as HTML
function safeText(text) {
  text = String(text);
  text = text.split("&").join("&amp;");
  text = text.split("<").join("&lt;");
  text = text.split(">").join("&gt;");
  return text;
}

//---------- Start ----------
//this is a seeding data that initialized when the application start
//It creates and loads the list and then fills it with the data from starting section

seedList("users", startingUsers);
seedList("students", startingStudents);
seedList("grades", startingGrades);
seedList("payments", startingPayments);
