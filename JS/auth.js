/*
Name of Group Members:
Jajuan Brown (2504721)
Jordon Cameron (2507369)
Mowaine Spaulding (2504345)
Raeshana Brown (2505929)
Shanoy Smellie (2504660)
Zaid Burrell (2505162)

auth.js - login and page protection
Load after database.js.
*/

//Page each role goes to after logging in
var rolePages = {
  admin: "admin.html",
  teacher: "teacher.html",
  viewer: "viewer.html"
};

//Called by the login form: onsubmit="return login();"
function login() {
  var userType = document.getElementById("user-type").value;
  var username = document.getElementById("username").value.trim().toLowerCase();
  var password = document.getElementById("password").value;
  var message = document.getElementById("message");
  var users = readList("users");
  var foundUser = null;

  message.className = "message error";

  //Validation: every box must be filled in
  if (userType == "") {
    message.innerHTML = "Please select a user type.";
    return false;
  }

  if (username == "" || password == "") {
    message.innerHTML = "Please enter your username and password.";
    return false;
  }

  //Look for an account with the same username, password and user type
  for (var i = 0; i < users.length; i++) {
    if (users[i].username == username && users[i].password == password && users[i].role == userType) {
      foundUser = users[i];
    }
  }

  if (foundUser == null) {
    message.innerHTML = "Wrong username, password or user type.";
    return false;
  }

  //Remember who logged in for this tab only. The password is not saved.
  var currentUser = {
    username: foundUser.username,
    name: foundUser.name,
    role: foundUser.role,
    subjects: foundUser.subjects
  };

  sessionStorage.setItem("currentUser", JSON.stringify(currentUser));

  //Send the user to their own dashboard
  window.location.href = rolePages[foundUser.role];

  //Stop the form from reloading the page
  return false;
}

//Returns the logged in user, or null if nobody is logged in
function getCurrentUser() {
  var text = sessionStorage.getItem("currentUser");

  if (text == null) {
    return null;
  }

  return JSON.parse(text);
}

//Sends the user back to login if their role is not in allowedRoles.
//Use it on each portal page, e.g. <body onload="checkAccess(['admin'])">
function checkAccess(allowedRoles) {
  var user = getCurrentUser();
  var allowed = false;

  if (user != null) {
    for (var i = 0; i < allowedRoles.length; i++) {
      if (allowedRoles[i] == user.role) {
        allowed = true;
      }
    }
  }

  if (allowed == false) {
    window.location.replace("login.html");
    return null;
  }

  return user;
}

//Called by every logout link for the different user-types on the login page 
function logout() {
  sessionStorage.removeItem("currentUser");
}
