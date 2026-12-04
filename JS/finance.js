/*
Name of Group Members:
Jajuan Brown (2504721)
Jordon Cameron (2507369)
Mowaine Spaulding (2504345)
Raeshana Brown (2505929)
Shanoy Smellie (2504660)
Zaid Burrell (2505162)
*/
document.addEventListener("DOMContentLoaded", () => {
  // Only a logged in admin may use this page
  const user = JSON.parse(sessionStorage.getItem("currentUser"));

  if (user === null || user.role !== "admin") {
    window.location.replace("login.html");
    return;
  }

  // Initialize sample data
  if (!localStorage.getItem("students")) {
    localStorage.setItem(
      "students",
      JSON.stringify([
        { id: "STU001", name: "Alice Smith", tuitionFee: 5000 },
        { id: "STU002", name: "Bob Jones", tuitionFee: 4500 },
        { id: "STU003", name: "Charlie Brown", tuitionFee: 6000 },
      ]),
    );

    localStorage.setItem(
      "payments",
      JSON.stringify([
        { paymentId: "PAY001", studentId: "STU001", amount: 2000 },
      ]),
    );
  }

  loadLedger();

  document
    .getElementById("searchInput")
    .addEventListener("keyup", filterLedger);

  document
    .getElementById("statusFilter")
    .addEventListener("change", filterLedger);

  document
    .getElementById("printBtn")
    .addEventListener("click", () => window.print());

  document
    .getElementById("paymentForm")
    .addEventListener("submit", handlePaymentSubmit);

  document.getElementById("logoutBtn").addEventListener("click", handleLogout);
});

// =========================================
// STUDENT HELPER FUNCTIONS
// =========================================

function getStudentId(student) {
  return student.studentId || student.id || student.studentID || "Unknown ID";
}

function getStudentName(student) {
  return (
    student.name || student.fullName || student.studentName || "Unknown Name"
  );
}

// Yearly tuition in J$ for each form (same fees as database.js)
function getStudentTuition(student) {
  const fees = {
    first: 25000,
    second: 25000,
    third: 25000,
    fourth: 27500,
    fifth: 27500,
    "sixth-one": 32000,
    "sixth-two": 32000,
  };

  return fees[student.form] || 0;
}

function getStudentPayments(studentId, payments) {
  return payments.filter((payment) => payment.studentId === studentId);
}

function calculateStatus(balance, totalPaid) {
  if (balance <= 0) return "Paid";

  if (totalPaid > 0) return "Pending";

  return "Outstanding";
}

// =========================================
// LOAD LEDGER
// =========================================

function loadLedger() {
  const students = JSON.parse(localStorage.getItem("students")) || [];

  const payments = JSON.parse(localStorage.getItem("payments")) || [];

  const tableBody = document.getElementById("ledgerBody");

  tableBody.innerHTML = "";

  if (students.length === 0) {
    tableBody.innerHTML = `
            <tr>
                <td colspan="7">
                    No student records found.
                </td>
            </tr>
        `;

    return;
  }

  students
    .filter((student) => student.status === "Active")
    .forEach((student) => {
      const id = getStudentId(student);
      const name = getStudentName(student);
      const tuition = getStudentTuition(student);

      const studentPayments = getStudentPayments(id, payments);

      const totalPaid = studentPayments.reduce(
        (sum, p) => sum + Number(p.amount),
        0,
      );

      const balance = tuition - totalPaid;

      const status = calculateStatus(balance, totalPaid);

      tableBody.innerHTML += `
            <tr>
                <td>${id}</td>
                <td>${name}</td>
                <td>J$${tuition.toFixed(2)}</td>
                <td>J$${totalPaid.toFixed(2)}</td>
                <td>J$${balance.toFixed(2)}</td>
                <td>
                    <span class="status-badge status-${status.toLowerCase()}">
                        ${status}
                    </span>
                </td>
                <td class="admin-only">
                    <button class="btn-pay-quick" data-id="${id}">
                        Record Payment
                    </button>
                </td>
            </tr>
        `;
    });

  attachQuickPayListeners();
  checkUserRole();
}

// =========================================
// PAYMENT SUBMISSION
// =========================================

function handlePaymentSubmit(event) {
  event.preventDefault();

  const studentId = document.getElementById("payStudentId").value.trim();
  const amount = parseFloat(document.getElementById("payAmount").value);

  if (!studentId || isNaN(amount) || amount <= 0) {
    alert("Please enter a valid Student ID and amount.");
    return;
  }

  const students = JSON.parse(localStorage.getItem("students")) || [];
  const payments = JSON.parse(localStorage.getItem("payments")) || [];

  // The student must exist
  const student = students.find(
    (s) => getStudentId(s).toLowerCase() === studentId.toLowerCase(),
  );

  if (!student) {
    alert("No student has the ID " + studentId + ".");
    return;
  }

  // The payment cannot be more than what the student owes
  const totalPaid = getStudentPayments(getStudentId(student), payments).reduce(
    (sum, p) => sum + Number(p.amount),
    0,
  );

  const balance = getStudentTuition(student) - totalPaid;

  if (balance <= 0) {
    alert(getStudentName(student) + " has already paid in full.");
    return;
  }

  if (amount > balance) {
    alert(
      "The amount is more than the balance of J$" + balance.toFixed(2) + ".",
    );
    return;
  }

  payments.push({
    paymentId: "PAY" + Date.now(),
    studentId: getStudentId(student),
    amount,
    date: new Date().toISOString().split("T")[0],
  });

  localStorage.setItem("payments", JSON.stringify(payments));

  document.getElementById("paymentForm").reset();

  alert(`Payment of J$${amount.toFixed(2)} recorded.`);
  loadLedger();
}

// =========================================
// QUICK PAY BUTTONS
// =========================================

function attachQuickPayListeners() {
  document.querySelectorAll(".btn-pay-quick").forEach((button) => {
    button.addEventListener("click", (event) => {
      document.getElementById("payStudentId").value = event.target.dataset.id;

      document.getElementById("payAmount").focus();

      document
        .getElementById("paymentForm")
        .scrollIntoView({ behavior: "smooth" });
    });
  });
}

// =========================================
// SEARCH & FILTER
// =========================================

function filterLedger() {
  const search = document.getElementById("searchInput").value.toLowerCase();

  const filter = document.getElementById("statusFilter").value;

  const rows = document.querySelectorAll("#ledgerBody tr");

  rows.forEach((row) => {
    const id = row.cells[0].innerText.toLowerCase();
    const name = row.cells[1].innerText.toLowerCase();
    const status = row.cells[5].innerText;

    const show =
      (id.includes(search) || name.includes(search)) &&
      (filter === "All" || status === filter);

    row.style.display = show ? "" : "none";
  });
}

// =========================================
// ROLE CHECK
// =========================================

function checkUserRole() {
  const user = JSON.parse(sessionStorage.getItem("currentUser"));

  if (user !== null && user.role === "viewer") {
    document
      .querySelectorAll(".admin-only")
      .forEach((item) => (item.style.display = "none"));
  }
}

// =========================================
// LOGOUT
// =========================================

function handleLogout(event) {
  if (event) event.preventDefault();

  if (confirm("Are you sure you want to log out?")) {
    sessionStorage.removeItem("currentUserRole");
    sessionStorage.removeItem("currentUser");

    window.location.href = "login.html";
  }
}
