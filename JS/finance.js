document.addEventListener("DOMContentLoaded", () => {

    // Initialize sample data
    if (!localStorage.getItem("students")) {

        localStorage.setItem("students", JSON.stringify([
            { id: "STU001", name: "Alice Smith", tuitionFee: 5000 },
            { id: "STU002", name: "Bob Jones", tuitionFee: 4500 },
            { id: "STU003", name: "Charlie Brown", tuitionFee: 6000 }
        ]));

        localStorage.setItem("payments", JSON.stringify([
            { paymentId: "PAY001", studentId: "STU001", amount: 2000 }
        ]));
    }

    loadLedger();

    document.getElementById("searchInput")
        .addEventListener("keyup", filterLedger);

    document.getElementById("statusFilter")
        .addEventListener("change", filterLedger);

    document.getElementById("printBtn")
        .addEventListener("click", () => window.print());

    document.getElementById("paymentForm")
        .addEventListener("submit", handlePaymentSubmit);

    document.getElementById("logoutBtn")
        .addEventListener("click", handleLogout);
});


// =========================================
// STUDENT HELPER FUNCTIONS
// =========================================

function getStudentId(student) {
    return student.studentId ||
           student.id ||
           student.studentID ||
           "Unknown ID";
}

function getStudentName(student) {
    return student.name ||
           student.fullName ||
           student.studentName ||
           "Unknown Name";
}

function getStudentTuition(student) {
    return Number(student.tuitionFee) || 5000;
}

function getStudentPayments(studentId, payments) {
    return payments.filter(
        payment => payment.studentId === studentId
    );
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

    const students =
        JSON.parse(localStorage.getItem("students")) || [];

    const payments =
        JSON.parse(localStorage.getItem("payments")) || [];

    const tableBody =
        document.getElementById("ledgerBody");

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

    students.forEach(student => {

        const id = getStudentId(student);
        const name = getStudentName(student);
        const tuition = getStudentTuition(student);

        const studentPayments =
            getStudentPayments(id, payments);

        const totalPaid =
            studentPayments.reduce(
                (sum, p) => sum + Number(p.amount),
                0
            );

        const balance = tuition - totalPaid;

        const status =
            calculateStatus(balance, totalPaid);

        tableBody.innerHTML += `
            <tr>
                <td>${id}</td>
                <td>${name}</td>
                <td>$${tuition.toFixed(2)}</td>
                <td>$${totalPaid.toFixed(2)}</td>
                <td>$${balance.toFixed(2)}</td>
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

    const payments = JSON.parse(localStorage.getItem("payments")) || [];

    payments.push({
        paymentId: "PAY" + Date.now(),
        studentId,
        amount,
        date: new Date().toISOString().split("T")[0]
    });

    localStorage.setItem("payments", JSON.stringify(payments));

    document.getElementById("paymentForm").reset();

    alert(`Payment of $${amount.toFixed(2)} recorded.`);
    loadLedger();
}

// =========================================
// QUICK PAY BUTTONS
// =========================================

function attachQuickPayListeners() {

    document.querySelectorAll(".btn-pay-quick").forEach(button => {

        button.addEventListener("click", event => {

            document.getElementById("payStudentId").value =
                event.target.dataset.id;

            document.getElementById("payAmount").focus();

            document.getElementById("paymentForm")
                .scrollIntoView({ behavior: "smooth" });
        });
    });
}

// =========================================
// SEARCH & FILTER
// =========================================

function filterLedger() {

    const search = document.getElementById("searchInput")
        .value.toLowerCase();

    const filter = document.getElementById("statusFilter").value;

    const rows = document.querySelectorAll("#ledgerBody tr");

    rows.forEach(row => {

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

    if (sessionStorage.getItem("currentUserRole") === "Viewer") {

        document.querySelectorAll(".admin-only")
            .forEach(item => item.style.display = "none");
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


    

