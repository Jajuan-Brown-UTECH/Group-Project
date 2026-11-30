/*
Name of Group Members:
Jajuan Brown (2504721)
Jordon Cameron (2507369)
Mowaine Spaulding (2504345)
Raeshana Brown (2505929)
Shanoy Smellie (2504660)
Zaid Burrell (2505162)

calculations.js - grade maths for the teacher portal
*/

//Subjects taught at the school
var subjectList = [
  "Math",
  "English",
  "Social Studies",
  "Information Technology",
  "Spanish",
];

//Form values from admin.html and the name shown on screen
var formValues = [
  "first",
  "second",
  "third",
  "fourth",
  "fifth",
  "sixth-one",
  "sixth-two",
];
var formLabels = ["1", "2", "3", "4", "5", "6A", "6B"];

//Average of a list of scores, rounded to 1 decimal place
function getAverage(scores) {
  if (scores.length == 0) {
    return 0;
  }

  var total = 0;

  for (var i = 0; i < scores.length; i++) {
    total = total + scores[i];
  }

  return Math.round((total / scores.length) * 10) / 10;
}

//Letter grade for a score
function getLetterGrade(score) {
  if (score >= 80) {
    return "A";
  } else if (score >= 70) {
    return "B";
  } else if (score >= 60) {
    return "C";
  } else if (score >= 50) {
    return "D";
  } else {
    return "F";
  }
}

//Remark for a score
function getRemark(score) {
  var letter = getLetterGrade(score);

  if (letter == "A") {
    return "Excellent";
  } else if (letter == "B") {
    return "Very Good";
  } else if (letter == "C") {
    return "Good";
  } else if (letter == "D") {
    return "Fair";
  } else {
    return "Needs Improvement";
  }
}

//Every score one student has in one subject
function getSubjectScores(studentId, subject, grades) {
  var scores = [];

  for (var i = 0; i < grades.length; i++) {
    if (grades[i].studentId == studentId && grades[i].module == subject) {
      scores.push(grades[i].score);
    }
  }

  return scores;
}

//Overall average = the average of the student's subject averages
function getOverallAverage(studentId, grades) {
  var subjectAverages = [];

  for (var i = 0; i < subjectList.length; i++) {
    var scores = getSubjectScores(studentId, subjectList[i], grades);

    if (scores.length > 0) {
      subjectAverages.push(getAverage(scores));
    }
  }

  return getAverage(subjectAverages);
}

//On-screen name of a form, e.g. "third" gives "3"
function getFormLabel(formValue) {
  for (var i = 0; i < formValues.length; i++) {
    if (formValues[i] == formValue) {
      return formLabels[i];
    }
  }

  return "";
}
