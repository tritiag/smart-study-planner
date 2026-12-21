
// GET HTML ELEMENTS
const taskForm = document.getElementById("taskForm");
const taskName = document.getElementById("taskName");
const subject = document.getElementById("subject");
const deadline = document.getElementById("deadline");
const priority = document.getElementById("priority");
const taskList = document.getElementById("taskList");

// LOAD TASKS FROM LOCAL STORAGE
let tasks = JSON.parse(localStorage.getItem("tasks")) || [];
let currentFilter = "All";
let editId = null;

// SAVE TASKS
function saveTasks() {
    localStorage.setItem("tasks", JSON.stringify(tasks));
}

// ADD OR UPDATE TASK
taskForm.addEventListener("submit", function(e) {
    e.preventDefault();

    if (editId !== null) {
        let task = tasks.find(t => t.id === editId);

        task.name = taskName.value;
        task.subject = subject.value;
        task.deadline = deadline.value;
        task.priority = priority.value;

        editId = null;
        document.getElementById("submitBtn").textContent = "Add Task";

    } else {
        let task = {
            id: Date.now(),
            name: taskName.value,
            subject: subject.value,
            deadline: deadline.value,
            priority: priority.value,
            completed: false,
            completedAt: null
        };

        tasks.push(task);
    }

    saveTasks();
    taskForm.reset();
    displayTasks();
});

// DISPLAY TASKS
function displayTasks() {
    taskList.innerHTML = "";

    let filteredTasks = tasks.filter(task => {
        if (currentFilter === "Pending") return !task.completed;
        if (currentFilter === "Completed") return task.completed;
        return true;
    });

    if (filteredTasks.length === 0) {
        taskList.innerHTML = "<p>No tasks found. Add a new task!</p>";
    }

    filteredTasks.forEach(task => {
        let div = document.createElement("div");

        div.className = task.completed
            ? "task completed"
            : "task";

        const info = document.createElement("div");
        info.className = "task-info";

        const title = document.createElement("h3");
        title.textContent = task.name;

        const details = document.createElement("p");
        details.textContent =
            task.subject + " | Deadline: " + task.deadline;

        const badge = document.createElement("span");
        badge.className = "priority " + task.priority;
        badge.textContent = task.priority + " Priority";

        info.append(title, details, badge);

        const actions = document.createElement("div");
        actions.className = "task-actions";

        const completeBtn = document.createElement("button");
        completeBtn.textContent = task.completed ? "Undo" : "Done";
        completeBtn.addEventListener("click", () => toggleTask(task.id));

        const editBtn = document.createElement("button");
        editBtn.textContent = "Edit";
        editBtn.addEventListener("click", () => editTask(task.id));

        const deleteBtn = document.createElement("button");
        deleteBtn.textContent = "Delete";
        deleteBtn.addEventListener("click", () => deleteTask(task.id));

        actions.append(completeBtn, editBtn, deleteBtn);
        div.append(info, actions);
        taskList.appendChild(div);
    });

    updateDashboard();
}

// FILTER TASKS
function filterTasks(filter) {
    currentFilter = filter;
    displayTasks();
}

// COMPLETE / UNDO TASK
function toggleTask(id) {
    let task = tasks.find(t => t.id === id);

    task.completed = !task.completed;
    task.completedAt = task.completed
        ? new Date().toISOString().split("T")[0]
        : null;

    saveTasks();
    displayTasks();
}

// EDIT TASK
function editTask(id) {
    let task = tasks.find(t => t.id === id);

    taskName.value = task.name;
    subject.value = task.subject;
    deadline.value = task.deadline;
    priority.value = task.priority;

    editId = id;

    document.getElementById("submitBtn").textContent = "Update Task";

    window.scrollTo({ top: 0, behavior: "smooth" });
}

// DELETE TASK
function deleteTask(id) {
    if (confirm("Are you sure you want to delete this task?")) {
        tasks = tasks.filter(t => t.id !== id);

        saveTasks();
        displayTasks();
    }
}

// UPDATE DASHBOARD
function updateDashboard() {
    let total = tasks.length;

    let completed = tasks.filter(t => t.completed).length;

    let pending = total - completed;

    document.getElementById("totalTasks").textContent = total;
    document.getElementById("completedTasks").textContent = completed;
    document.getElementById("pendingTasks").textContent = pending;

    let today = new Date().toLocaleDateString("en-CA");

    let todaysTasks = tasks.filter(t => t.deadline === today);
    let todaysCompleted = todaysTasks.filter(t => t.completed).length;

    let percentage = todaysTasks.length === 0
        ? 0
        : Math.round((todaysCompleted / todaysTasks.length) * 100);

    document.getElementById("progressFill").style.width =
        percentage + "%";

    document.getElementById("progressText").textContent =
        percentage + "% of today's due tasks completed";

    updateStreak();
    updateWeeklyChart();
}

// STUDY STREAK
function updateStreak() {
    let dates = [...new Set(
        tasks
        .filter(t => t.completed && t.completedAt)
        .map(t => t.completedAt)
    )].sort().reverse();

    let streak = 0;
    let date = new Date();

    let today = new Date().toLocaleDateString("en-CA");

    if (dates[0] !== today) {
        date.setDate(date.getDate() - 1);
    }

    while (true) {
        let day = date.toLocaleDateString("en-CA");

        if (dates.includes(day)) {
            streak++;
            date.setDate(date.getDate() - 1);
        } else {
            break;
        }
    }

    document.getElementById("streak").textContent =
        streak + " days";
}

// WEEKLY PRODUCTIVITY CHART
function updateWeeklyChart() {
    const chart = document.getElementById("weeklyChart");
    chart.innerHTML = "";

    for (let i = 6; i >= 0; i--) {
        let date = new Date();
        date.setDate(date.getDate() - i);

        let day = date.toLocaleDateString("en-CA");

        let count = tasks.filter(t =>
            t.completed && t.completedAt === day
        ).length;

        let div = document.createElement("div");
        div.className = "chart-item";

        let number = document.createElement("span");
        number.textContent = count;

        let bar = document.createElement("div");
        bar.className = "bar";
        bar.style.height = (count === 0 ? 3 : count * 20) + "px";

        let label = document.createElement("small");
        label.textContent = date.toLocaleDateString("en", {
            weekday: "short"
        });

        div.append(number, bar, label);
        chart.appendChild(div);
    }
}

// DARK / LIGHT MODE
document.getElementById("themeBtn").addEventListener("click", function() {
    document.body.classList.toggle("dark");

    let dark = document.body.classList.contains("dark");

    this.textContent = dark ? "☀️" : "🌙";

    localStorage.setItem("theme", dark ? "dark" : "light");
});

if (localStorage.getItem("theme") === "dark") {
    document.body.classList.add("dark");
    document.getElementById("themeBtn").textContent = "☀️";
}

// POMODORO TIMER
let timeLeft = 25 * 60;
let timerInterval = null;
let isBreak = false;

const timerDisplay = document.getElementById("timerDisplay");
const timerMode = document.getElementById("timerMode");

function updateTimer() {
    let minutes = Math.floor(timeLeft / 60);
    let seconds = timeLeft % 60;

    timerDisplay.textContent =
        String(minutes).padStart(2, "0") + ":" +
        String(seconds).padStart(2, "0");
}

function startTimer() {
    if (timerInterval !== null) return;

    timerInterval = setInterval(function() {
        if (timeLeft > 0) {
            timeLeft--;
            updateTimer();
        } else {
            clearInterval(timerInterval);
            timerInterval = null;

            alert(isBreak
                ? "Break over! Time to study."
                : "Great work! Take a 5-minute break.");

            switchMode(!isBreak);
        }
    }, 1000);
}

function switchMode(breakMode) {
    clearInterval(timerInterval);
    timerInterval = null;

    isBreak = breakMode;
    timeLeft = isBreak ? 5 * 60 : 25 * 60;

    timerMode.textContent = isBreak
        ? "Break Time ☕"
        : "Study Time 📚";

    document.getElementById("modeBtn").textContent =
        isBreak ? "Back to Study" : "Take a Break";

    updateTimer();
}

document.getElementById("startBtn").addEventListener("click", startTimer);

document.getElementById("pauseBtn").addEventListener("click", function() {
    clearInterval(timerInterval);
    timerInterval = null;
});

document.getElementById("resetBtn").addEventListener("click", function() {
    switchMode(isBreak);
});

document.getElementById("modeBtn").addEventListener("click", function() {
    switchMode(!isBreak);
});

// MOTIVATIONAL QUOTES
const quotes = [
    "Success is the sum of small efforts repeated daily.",
    "Don't stop until you're proud.",
    "Great things take time. Keep going!",
    "Your future is created by what you do today.",
    "Dream big. Start small. Act now.",
    "One page at a time, one step at a time.",
    "Discipline beats motivation."
];

function newQuote() {
    let index = Math.floor(Math.random() * quotes.length);
    document.getElementById("quote").textContent = quotes[index];
}

document.getElementById("quoteBtn").addEventListener("click", newQuote);

// INITIALIZE APP
updateTimer();
newQuote();
displayTasks();
