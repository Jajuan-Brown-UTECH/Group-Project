//Database Initialization

//Users
if (!localStorage.getItem("users")) {
    const users = [
        {
            username: "admin",
            password: "admin123",
            role: "admin"
        },
        {
            username: "teacher",
            password: "teacher123",
            role: "teacher"
        },
        {
            username: "student",
            password: "student123",
            role: "student"
        },
        {
            username: "viewer",
            password: "viewer123",
            role: "viewer"
        }
    ];

    localStorage.setItem("users", JSON.stringify(users));
}

//Students
if (!localStorage.getItem("students")) {
    const students = [
        {
            studentId: "S001",
            name: "John Brown",
            class: "Grade 11",
            semester: "1"
        },
        {
            studentId: "S002",
            name: "Lisa Smith",
            class: "Grade 10",
            semester: "1"
        }
    ];

    localStorage.setItem("students", JSON.stringify(students));
}

//Teachers
if (!localStorage.getItem("teachers")) {
    const teachers = [
        {
            teacherId: "T001",
            name: "Mr. Johnson",
            subjects: ["Mathematics"]
        },
        {
            teacherId: "T002",
            name: "Mrs. Wilson",
            subjects: ["English"]
        }
    ];

    localStorage.setItem("teachers", JSON.stringify(teachers));
}

//Subjects
if (!localStorage.getItem("subjects")) {
    const subjects = [
        {
            subjectId: "SUB001",
            name: "Mathematics"
        },
        {
            subjectId: "SUB002",
            name: "English"
        }
    ];

    localStorage.setItem("subjects", JSON.stringify(subjects));
}

//Grades
if (!localStorage.getItem("grades")) {
    localStorage.setItem("grades", JSON.stringify([]));
}

//Payments
if (!localStorage.getItem("payments")) {
    localStorage.setItem("payments", JSON.stringify([]));
}