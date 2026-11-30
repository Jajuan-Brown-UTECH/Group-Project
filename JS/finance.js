/*
Name of Group Members:
Jajuan Brown (2504721)
Jordon Cameron (2507369)
Mowaine Spaulding (2504345)
Raeshana Brown (2505929)
Shanoy Smellie (2504660)
Zaid Burrell (2505162)

finance.js - financial ledger
Load after database.js and auth.js.
Shows each student's tuition, payments, balance and status,
and lets the admin record and delete payments.
*/

var financeStudents = readList("students");
var financePayments = readList("payments");

//Called by <body onload>
function startFinance() {
  var user = checkAccess(["admin"]);

  if (user == null) {
    return;
  }

  loadLedger();
  loadTransactions();
}

//Finds a student by ID (null if not found)
function findFinanceStudent(id) {
  for (var i = 0; i < financeStudents.length; i++) {
    if (financeStudents[i].studentId.toLowerCase() == id.toLowerCase()) {
      return financeStudents[i];
    }
  }

  return null;
}

//Builds the ledger table, using the search box and the status filter
function loadLedger() {
  var search = document.getElementById("searchInput").value.trim().toLowerCase();
  var statusFilter = document.getElementById("statusFilter").value;
  var rows = "";

  for (var i = 0; i < financeStudents.length; i++) {
    var s = financeStudents[i];

    //Only active students are billed
    if (s.status == "Active") {
      var status = getPaymentStatus(s, financePayments);
      var matchesSearch = s.studentId.toLowerCase().indexOf(search) >= 0 || s.name.toLowerCase().indexOf(search) >= 0;
      var matchesStatus = statusFilter == "All" || statusFilter == status;

      if (matchesSearch && matchesStatus) {
        rows = rows + "<tr>";
        rows = rows + "<td>" + s.studentId + "</td>";
        rows = rows + "<td>" + safeText(s.name) + "</td>";
        rows = rows + "<td>" + formatMoney(getTuition(s)) + "</td>";
        rows = rows + "<td>" + formatMoney(getAmountPaid(s.studentId, financePayments)) + "</td>";
        rows = rows + "<td>" + formatMoney(getBalance(s, financePayments)) + "</td>";
        rows = rows + "<td><span class='status-badge status-" + status.toLowerCase() + "'>" + status + "</span></td>";
        rows = rows + "<td class='admin-only'><button type='button' onclick=\"fillPayment('" + s.studentId + "')\">Record Payment</button></td>";
        rows = rows + "</tr>";
      }
    }
  }

  if (rows == "") {
    rows = "<tr><td colspan='7'>No financial records found.</td></tr>";
  }

  document.getElementById("ledgerBody").innerHTML = rows;
}

//Puts the student's ID into the payment form and moves the cursor to the amount
function fillPayment(studentId) {
  document.getElementById("payStudentId").value = studentId;
  document.getElementById("payAmount").focus();
}

//Called by the payment form
function recordPayment() {
  var studentId = document.getElementById("payStudentId").value.trim();
  var amount = parseFloat(document.getElementById("payAmount").value);
  var message = document.getElementById("paymentMessage");
  var student = findFinanceStudent(studentId);

  message.className = "message error";

  //Validation
  if (student == null || student.status != "Active") {
    message.innerHTML = "No active student has the ID " + safeText(studentId) + ".";
    return false;
  }

  if (isNaN(amount) || amount <= 0) {
    message.innerHTML = "Please enter an amount greater than 0.";
    return false;
  }

  var balance = getBalance(student, financePayments);

  if (balance <= 0) {
    message.innerHTML = safeText(student.name) + " has already paid in full.";
    return false;
  }

  if (amount > balance) {
    message.innerHTML = "The amount is more than the balance of " + formatMoney(balance) + ".";
    return false;
  }

  //Save the payment
  var today = new Date();
  var month = today.getMonth() + 1;
  var day = today.getDate();

  if (month < 10) {
    month = "0" + month;
  }

  if (day < 10) {
    day = "0" + day;
  }

  financePayments.push({
    paymentId: Date.now(),
    studentId: student.studentId,
    amount: amount,
    date: today.getFullYear() + "-" + month + "-" + day
  });

  writeList("payments", financePayments);

  message.innerHTML = formatMoney(amount) + " recorded for " + safeText(student.name) + ". Status: " + getPaymentStatus(student, financePayments) + ".";
  message.className = "message success";

  document.getElementById("paymentForm").reset();
  loadLedger();
  loadTransactions();
  return false;
}

//Builds the transactions table
function loadTransactions() {
  var rows = "";

  for (var i = 0; i < financePayments.length; i++) {
    var p = financePayments[i];
    var student = findFinanceStudent(p.studentId);
    var name = "Unknown";

    if (student != null) {
      name = safeText(student.name);
    }

    rows = rows + "<tr>";
    rows = rows + "<td>" + p.date + "</td>";
    rows = rows + "<td>" + p.studentId + "</td>";
    rows = rows + "<td>" + name + "</td>";
    rows = rows + "<td>" + formatMoney(p.amount) + "</td>";
    rows = rows + "<td><button type='button' onclick='deletePayment(" + p.paymentId + ")'>Delete</button></td>";
    rows = rows + "</tr>";
  }

  if (rows == "") {
    rows = "<tr><td colspan='5'>No payments recorded.</td></tr>";
  }

  document.getElementById("transactionBody").innerHTML = rows;
}

//Removes a payment after the admin confirms
function deletePayment(paymentId) {
  var choice = window.confirm("Delete this payment? The student's balance will go back up.");

  if (choice == false) {
    return;
  }

  var newPayments = [];

  for (var i = 0; i < financePayments.length; i++) {
    if (financePayments[i].paymentId != paymentId) {
      newPayments.push(financePayments[i]);
    }
  }

  financePayments = newPayments;
  writeList("payments", financePayments);

  loadLedger();
  loadTransactions();
}
