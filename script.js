// ================================================================
// EduTrack — Student Management Dashboard
// script.js
//
// TOPICS COVERED (great for assignment explanations):
//  1. Constructor Function  — creates Student "blueprints"
//  2. Object Methods        — introduceStudent(), showCourseDetails()
//  3. Array of Objects      — storing all student records
//  4. DOM Manipulation      — selecting, creating, updating elements
//  5. Event Listeners       — button clicks, input events
//  6. setInterval()         — digital clock + study timer
//  7. Search / Filter       — live filtering of student cards
//  8. Delete Feature        — removing students from array + UI
// ================================================================


// ──────────────────────────────────────────────────────────────
// 1. CONSTRUCTOR FUNCTION
//    A constructor is like a "mold" or "template" for creating
//    many similar objects (students). When we call 'new Student()'
//    JavaScript creates a fresh object and fills it with the
//    properties we define using 'this'.
// ──────────────────────────────────────────────────────────────
function Student(id, name, age, course) {
  // 'this' refers to the new object being created
  this.id     = id;       // unique number to identify the student
  this.name   = name;     // student's full name (string)
  this.age    = age;      // student's age (number)
  this.course = course;   // enrolled course (string)
  this.date   = new Date().toLocaleDateString("en-US", {
    year: "numeric", month: "short", day: "numeric"
  });                     // enrolment date (auto-set to today)

  // ── 2a. OBJECT METHOD: introduceStudent()
  //    A method is a function stored inside an object.
  //    When we call student.introduceStudent(), JavaScript runs
  //    this function and 'this' refers to that specific student.
  this.introduceStudent = function () {
    return (
      "Hi! My name is " + this.name + ". " +
      "I am " + this.age + " years old and currently " +
      "studying " + this.course + ". " +
      "I joined on " + this.date + ". Nice to meet you!"
    );
  };

  // ── 2b. OBJECT METHOD: showCourseDetails()
  //    Returns structured information about the student's course.
  this.showCourseDetails = function () {
    // A lookup table (plain object) mapping courses to descriptions
    var courseInfo = {
      "Computer Science":      "Covers algorithms, data structures, operating systems, and software engineering fundamentals.",
      "Web Development":       "Focuses on HTML, CSS, JavaScript, and modern frameworks for building interactive websites.",
      "Data Science":          "Explores statistics, Python, machine learning, and data visualization techniques.",
      "Artificial Intelligence": "Studies neural networks, deep learning, NLP, and AI problem-solving methods.",
      "Cybersecurity":         "Teaches network security, ethical hacking, cryptography, and digital forensics.",
      "Mobile App Dev":        "Covers native and cross-platform app development for iOS and Android.",
      "Mathematics":           "Includes calculus, linear algebra, discrete math, and numerical analysis.",
      "Physics":               "Studies mechanics, electromagnetism, thermodynamics, and modern physics."
    };

    // Return course details, or a default message if not found
    return {
      courseName: this.course,
      description: courseInfo[this.course] || "An exciting and enriching course with diverse learning opportunities."
    };
  };
}


// ──────────────────────────────────────────────────────────────
// 3. DATA STORAGE
//    We use an array to store all Student objects.
//    An array is an ordered list — perfect for multiple records.
// ──────────────────────────────────────────────────────────────
var students = [];        // starts empty — no students yet
var nextId   = 1;         // auto-incrementing ID counter
var studySessions = 0;    // tracks how many times timer was started


// ──────────────────────────────────────────────────────────────
// 4. DOM REFERENCES
//    We "grab" HTML elements using their id so JS can read
//    and update them. This is called DOM Manipulation.
// ──────────────────────────────────────────────────────────────
var nameInput      = document.getElementById("studentName");
var ageInput       = document.getElementById("studentAge");
var courseInput    = document.getElementById("studentCourse");
var addBtn         = document.getElementById("addStudentBtn");
var studentList    = document.getElementById("studentList");
var emptyState     = document.getElementById("emptyState");
var searchInput    = document.getElementById("searchInput");
var formMsg        = document.getElementById("formMsg");

// Stat display elements
var totalStudentsEl  = document.getElementById("totalStudents");
var totalCoursesEl   = document.getElementById("totalCourses");
var studySessionsEl  = document.getElementById("studySessions");
var avgAgeEl         = document.getElementById("avgAge");

// Modal elements
var modalOverlay = document.getElementById("modalOverlay");
var modalClose   = document.getElementById("modalClose");
var modalBody    = document.getElementById("modalBody");

// Clock element
var clockEl = document.getElementById("digitalClock");

// Study timer elements
var studyTimerEl   = document.getElementById("studyTimer");
var startTimerBtn  = document.getElementById("startTimerBtn");
var resetTimerBtn  = document.getElementById("resetTimerBtn");

// Hamburger (mobile menu)
var hamburger = document.getElementById("hamburger");
var sidebar   = document.querySelector(".sidebar");


// ──────────────────────────────────────────────────────────────
// 5. COLOUR PALETTE for student avatars (assigned by index)
// ──────────────────────────────────────────────────────────────
var avatarColors = [
  "linear-gradient(135deg,#7c6aff,#5540d8)",
  "linear-gradient(135deg,#4da6ff,#1a78cc)",
  "linear-gradient(135deg,#ff5fa0,#cc2266)",
  "linear-gradient(135deg,#38d986,#1aac60)",
  "linear-gradient(135deg,#ffa040,#cc6600)",
  "linear-gradient(135deg,#ff6b6b,#cc2222)",
  "linear-gradient(135deg,#a78bfa,#7c3aed)",
  "linear-gradient(135deg,#34d399,#059669)",
];


// ──────────────────────────────────────────────────────────────
// 6. DIGITAL CLOCK using setInterval()
//    setInterval(fn, ms) calls fn repeatedly every 'ms'
//    milliseconds. Here we update the clock every 1000ms = 1s.
// ──────────────────────────────────────────────────────────────
function updateClock() {
  var now = new Date();                           // current date/time

  var hours   = now.getHours();
  var minutes = now.getMinutes();
  var seconds = now.getSeconds();

  // Pad single digits with a leading zero: "9" → "09"
  var hh = (hours   < 10 ? "0" : "") + hours;
  var mm  = (minutes < 10 ? "0" : "") + minutes;
  var ss  = (seconds < 10 ? "0" : "") + seconds;

  // Write formatted time into the clock element
  clockEl.textContent = hh + ":" + mm + ":" + ss;
}

// Run immediately (so the clock shows at page load)
updateClock();

// Then update every second — this is setInterval in action!
setInterval(updateClock, 1000);


// ──────────────────────────────────────────────────────────────
// 7. STUDY TIMER using setInterval()
//    The timer counts up in seconds when the user presses Start.
//    setInterval stores a reference so we can stop it (clearInterval).
// ──────────────────────────────────────────────────────────────
var timerInterval  = null;  // holds the setInterval reference
var timerSeconds   = 0;     // total elapsed seconds
var timerRunning   = false; // is the timer currently running?

function formatTimerTime(totalSecs) {
  var h = Math.floor(totalSecs / 3600);
  var m = Math.floor((totalSecs % 3600) / 60);
  var s = totalSecs % 60;
  return (
    (h < 10 ? "0" : "") + h + ":" +
    (m < 10 ? "0" : "") + m + ":" +
    (s < 10 ? "0" : "") + s
  );
}

// Start / Pause button
startTimerBtn.addEventListener("click", function () {
  if (!timerRunning) {
    // ── START: begin counting every 1 second
    timerRunning = true;
    startTimerBtn.textContent = "Pause";

    // Count a new study session only on first start (not resume)
    if (timerSeconds === 0) {
      studySessions++;
      studySessionsEl.textContent = studySessions;
    }

    // setInterval calls the inner function every 1000ms
    timerInterval = setInterval(function () {
      timerSeconds++;
      studyTimerEl.textContent = formatTimerTime(timerSeconds);
    }, 1000);

  } else {
    // ── PAUSE: stop the interval without resetting seconds
    timerRunning = false;
    startTimerBtn.textContent = "Resume";
    clearInterval(timerInterval);   // stops the setInterval
  }
});

// Reset button — clears everything back to zero
resetTimerBtn.addEventListener("click", function () {
  timerRunning  = false;
  timerSeconds  = 0;
  clearInterval(timerInterval);
  studyTimerEl.textContent = "00:00:00";
  startTimerBtn.textContent = "Start";
});


// ──────────────────────────────────────────────────────────────
// 8. ADD STUDENT — Event Listener on the "Enroll" button
//    When clicked, we validate inputs, create a new Student
//    object using our Constructor, push it to the array,
//    then re-render the list (DOM manipulation).
// ──────────────────────────────────────────────────────────────
addBtn.addEventListener("click", function () {
  // Read values from the form inputs (DOM manipulation)
  var name   = nameInput.value.trim();
  var age    = parseInt(ageInput.value, 10);
  var course = courseInput.value;

  // ── VALIDATION: make sure all fields are filled in correctly
  if (!name) {
    showMessage("Please enter the student's name.", "error");
    return;
  }
  if (isNaN(age) || age < 5 || age > 99) {
    showMessage("Please enter a valid age (5–99).", "error");
    return;
  }
  if (!course) {
    showMessage("Please select a course.", "error");
    return;
  }

  // ── CREATE a new Student object using the Constructor
  //    'new' keyword calls the Student() function and returns
  //    a fresh object with all the properties and methods.
  var newStudent = new Student(nextId++, name, age, course);

  // ── STORE the student object in our array
  students.push(newStudent);

  // ── UPDATE the UI without refreshing the page
  renderStudents(students);
  updateStats();

  // ── CLEAR the form so it's ready for the next entry
  nameInput.value   = "";
  ageInput.value    = "";
  courseInput.value = "";

  showMessage("🎉 " + name + " enrolled successfully!", "success");
});

// Allow pressing Enter in any input to trigger Add
[nameInput, ageInput, courseInput].forEach(function (el) {
  el.addEventListener("keydown", function (e) {
    if (e.key === "Enter") addBtn.click();
  });
});


// ──────────────────────────────────────────────────────────────
// 9. RENDER STUDENTS (DOM Manipulation)
//    This function clears the student list and rebuilds it from
//    the 'studentsToShow' array. It creates HTML elements in JS.
// ──────────────────────────────────────────────────────────────
function renderStudents(studentsToShow) {
  // Remove all existing student cards from the list
  studentList.innerHTML = "";

  // If no students, show the empty-state placeholder
  if (studentsToShow.length === 0) {
    studentList.appendChild(createEmptyState());
    return;
  }

  // Loop through each student and create a card for them
  studentsToShow.forEach(function (student, index) {
    var card = createStudentCard(student, index);
    studentList.appendChild(card);   // add card to the DOM
  });
}

// Helper: build one student card element
function createStudentCard(student, index) {
  // 1. Create the outer card div
  var card = document.createElement("div");
  card.classList.add("student-card");

  // 2. Pick a colour from our palette (cycle through them)
  var colorStyle = avatarColors[index % avatarColors.length];

  // 3. Get the first letter of the student's name for the avatar
  var initials = student.name.charAt(0).toUpperCase();

  // 4. Build inner HTML using template literals (backtick strings)
  card.innerHTML =
    '<div class="student-avatar" style="background:' + colorStyle + '">' +
      initials +
    '</div>' +
    '<div class="student-info">' +
      '<p class="student-name">' + student.name + '</p>' +
      '<p class="student-meta">Age ' + student.age + ' &nbsp;·&nbsp; Enrolled ' + student.date + '</p>' +
    '</div>' +
    '<span class="student-badge">' + student.course + '</span>' +
    '<div class="student-actions">' +
      '<button class="btn-info" title="View Details">ℹ</button>' +
      '<button class="btn-del"  title="Delete Student">✕</button>' +
    '</div>';

  // 5. Add event listener to the Info button → open modal
  card.querySelector(".btn-info").addEventListener("click", function () {
    openModal(student, colorStyle);
  });

  // 6. Add event listener to the Delete button → remove student
  card.querySelector(".btn-del").addEventListener("click", function () {
    deleteStudent(student.id);
  });

  return card;
}

// Helper: create the "no students yet" message
function createEmptyState() {
  var div = document.createElement("div");
  div.classList.add("empty-state");
  div.innerHTML =
    '<div class="empty-icon">🎒</div>' +
    '<p>No students enrolled yet.<br/>Add one using the form!</p>';
  return div;
}


// ──────────────────────────────────────────────────────────────
// 10. DELETE STUDENT
//     We find the student by id in the array, remove it with
//     splice(), then re-render the list.
// ──────────────────────────────────────────────────────────────
function deleteStudent(id) {
  // 'findIndex' returns the position of the first match, or -1
  var idx = students.findIndex(function (s) { return s.id === id; });

  if (idx !== -1) {
    var removedName = students[idx].name;
    students.splice(idx, 1);    // removes 1 element at position idx
    renderStudents(students);
    updateStats();
    showMessage(removedName + " has been removed.", "error");
  }
}


// ──────────────────────────────────────────────────────────────
// 11. SEARCH / FILTER
//     As the user types, we filter the 'students' array to only
//     show students whose name or course matches the query.
// ──────────────────────────────────────────────────────────────
searchInput.addEventListener("input", function () {
  var query = searchInput.value.trim().toLowerCase();

  if (query === "") {
    // Empty search → show all students
    renderStudents(students);
    return;
  }

  // filter() returns a NEW array containing only matching students
  var filtered = students.filter(function (student) {
    return (
      student.name.toLowerCase().includes(query) ||
      student.course.toLowerCase().includes(query)
    );
  });

  renderStudents(filtered);
});


// ──────────────────────────────────────────────────────────────
// 12. UPDATE STATS PANEL
//     Recalculates total students, unique courses, and average age
//     then writes the numbers into the stat cards via DOM.
// ──────────────────────────────────────────────────────────────
function updateStats() {
  // Total students
  totalStudentsEl.textContent = students.length;

  // Unique courses (use a Set which auto-removes duplicates)
  var uniqueCourses = new Set(students.map(function (s) { return s.course; }));
  totalCoursesEl.textContent = uniqueCourses.size;

  // Average age (sum all ages then divide)
  if (students.length === 0) {
    avgAgeEl.textContent = "—";
  } else {
    var totalAge = students.reduce(function (sum, s) { return sum + s.age; }, 0);
    avgAgeEl.textContent = (totalAge / students.length).toFixed(1);
  }
}


// ──────────────────────────────────────────────────────────────
// 13. MODAL (pop-up) — calls the two Object Methods
//     introduceStudent() and showCourseDetails() are called here
//     to fill the modal with student-specific information.
// ──────────────────────────────────────────────────────────────
function openModal(student, colorStyle) {
  // Call Object Method 1: introduceStudent()
  var intro = student.introduceStudent();

  // Call Object Method 2: showCourseDetails()
  var courseDetails = student.showCourseDetails();

  // Build modal HTML content using the method results
  modalBody.innerHTML =
    '<div class="modal-avatar" style="background:' + colorStyle + '">' +
      student.name.charAt(0).toUpperCase() +
    '</div>' +
    '<p class="modal-name">' + student.name + '</p>' +
    '<p class="modal-intro">"' + intro + '"</p>' +
    '<p class="modal-section-title">Course Details</p>' +
    '<div class="modal-course-box">' +
      '<p class="modal-course-name">' + courseDetails.courseName + '</p>' +
      '<p class="modal-course-desc">' + courseDetails.description + '</p>' +
    '</div>';

  // Show the modal by adding the 'open' class (CSS handles animation)
  modalOverlay.classList.add("open");
}

// Close modal when clicking the X button
modalClose.addEventListener("click", function () {
  modalOverlay.classList.remove("open");
});

// Close modal when clicking outside the modal box
modalOverlay.addEventListener("click", function (e) {
  if (e.target === modalOverlay) {
    modalOverlay.classList.remove("open");
  }
});

// Close modal with Escape key
document.addEventListener("keydown", function (e) {
  if (e.key === "Escape") modalOverlay.classList.remove("open");
});


// ──────────────────────────────────────────────────────────────
// 14. FORM MESSAGE HELPER
//     Shows a success or error message below the form, then
//     hides it after 3 seconds using setTimeout().
// ──────────────────────────────────────────────────────────────
var msgTimeout = null;

function showMessage(text, type) {
  formMsg.textContent  = text;
  formMsg.className    = "form-msg " + type;   // applies color via CSS

  // Clear any previous timeout so messages don't overlap
  if (msgTimeout) clearTimeout(msgTimeout);

  // setTimeout runs once after the delay (not repeatedly)
  msgTimeout = setTimeout(function () {
    formMsg.textContent = "";
    formMsg.className   = "form-msg";
  }, 3000);   // 3000ms = 3 seconds
}


// ──────────────────────────────────────────────────────────────
// 15. HAMBURGER MENU (mobile sidebar toggle)
//     Tapping the ☰ icon opens/closes the sidebar on small screens.
// ──────────────────────────────────────────────────────────────
hamburger.addEventListener("click", function () {
  sidebar.classList.toggle("open");
});

// Close sidebar when clicking anywhere on the main content (mobile)
document.querySelector(".main-content").addEventListener("click", function () {
  if (sidebar.classList.contains("open")) {
    sidebar.classList.remove("open");
  }
});


// ──────────────────────────────────────────────────────────────
// 16. DEMO DATA — pre-load a couple of students so the dashboard
//     doesn't look empty on first load (optional, good for demos)
// ──────────────────────────────────────────────────────────────
var demoStudents = [
  { name: "Ayesha Khan",   age: 21, course: "Web Development"  },
  { name: "Ali Hassan",    age: 19, course: "Artificial Intelligence" },
  { name: "Sara Malik",    age: 22, course: "Data Science"     },
];

demoStudents.forEach(function (d) {
  students.push(new Student(nextId++, d.name, d.age, d.course));
});

// Initial render on page load
renderStudents(students);
updateStats();
