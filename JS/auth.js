//Login Auth

const loginForm = document.getElementById("login-form");

loginForm.addEventListener("submit", function (event) {

    event.preventDefault();

    const role = document.getElementById("user-type").value;
    const username = document.getElementById("username").value.trim();
    const password = document.getElementById("password").value.trim();
    const message = document.getElementById("message");

    const users = JSON.parse(localStorage.getItem("users")) || [];

    const user = users.find(
        u =>
            u.username === username &&
            u.password === password &&
            u.role === role
    );

    if (user) {

        // Save session
        sessionStorage.setItem(
            "currentUser",
            JSON.stringify(user)
        );

        message.style.color = "green";
        message.textContent = "Login successful!";

        // Redirect based on role
        switch (user.role) {

            case "admin":
                window.location.href = "../PAGES/admin.html";
                break;

            case "teacher":
                window.location.href = "../PAGES/teacher.html";
                break;

            case "student":
                window.location.href = "../PAGES/student.html";
                break;

            case "viewer":
                window.location.href = "../PAGES/viewer.html";
                break;
        }

    } else {

        message.style.color = "red";
        message.textContent =
            "Invalid username, password, or user type.";
    }
});