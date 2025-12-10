let startTime, interval;
let running = false;
let laps = [];

// Select elements
const display = document.getElementById("display");
const lapList = document.getElementById("lapList");
const fastest = document.getElementById("fastest");
const slowest = document.getElementById("slowest");
const average = document.getElementById("average");
const historyList = document.getElementById("historyList");

// Convert ms → mm:ss.ms
function formatTime(ms) {
    const minutes = String(Math.floor(ms / 60000)).padStart(2, "0");
    const seconds = String(Math.floor((ms % 60000) / 1000)).padStart(2, "0");
    const milli = String(ms % 1000).padStart(3, "0");
    return `${minutes}:${seconds}.${milli}`;
}

// Start
document.getElementById("startBtn").onclick = () => {
    if (running) return;
    running = true;
    startTime = Date.now() - (parseInt(display.dataset.time) || 0);

    interval = setInterval(() => {
        let current = Date.now() - startTime;
        display.innerText = formatTime(current);
        display.dataset.time = current;
    }, 10);
};

// Stop
document.getElementById("stopBtn").onclick = () => {
    running = false;
    clearInterval(interval);
};

// Reset
document.getElementById("resetBtn").onclick = () => {
    running = false;
    clearInterval(interval);
    display.dataset.time = 0;
    display.innerText = "00:00:00.000";
    laps = [];
    lapList.innerHTML = "";
    fastest.innerText = slowest.innerText = average.innerText = "--";
};

// LAP
document.getElementById("lapBtn").onclick = () => {
    if (!running) return;

    let lapTime = parseInt(display.dataset.time);
    laps.push(lapTime);

    let li = document.createElement("li");
    li.innerText = `Lap ${laps.length}: ${formatTime(lapTime)}`;
    lapList.appendChild(li);

    updateAnalysis();
};

// Update Analysis
function updateAnalysis() {
    if (laps.length === 0) return;

    let min = Math.min(...laps);
    let max = Math.max(...laps);
    let avg = laps.reduce((a, b) => a + b, 0) / laps.length;

    fastest.innerText = formatTime(min);
    slowest.innerText = formatTime(max);
    average.innerText = formatTime(Math.floor(avg));
}

// Reaction Time Mode

document.getElementById("reactionBtn").onclick = () => {
    display.innerText = "Wait...";
    display.style.background = "red";

    let delay = Math.random() * 3000 + 1500;

    setTimeout(() => {
        display.innerText = "CLICK!";
        display.style.background = "green";
        let start = Date.now();

        document.body.onclick = function () {
            let reaction = Date.now() - start;
            display.innerText = `Reaction: ${reaction} ms`;
            document.body.onclick = null;
            display.style.background = "black";
        };
    }, delay);
};

// Save Session
document.getElementById("saveSessionBtn").onclick = () => {
       if (parseInt(display.dataset.time) === 0) {
        alert("Start the stopwatch before saving!");
        return;
    }

    // Case 2: No laps recorded
    if (laps.length === 0) {
        alert("Run stopwatch and record at least one lap before saving!");
        return;
    }

    // If both conditions passed → SAVE SESSION
    alert("Session saved!")
    let session = {
        time: display.innerText,
        laps: laps.map(l => formatTime(l)),
        date: new Date().toLocaleString()
    };

    let history = JSON.parse(localStorage.getItem("stopwatchHistory") || "[]");
    history.push(session);
    localStorage.setItem("stopwatchHistory", JSON.stringify(history));

    loadHistory();
};
document.getElementById("resetsession").onclick = () => {
    localStorage.removeItem("stopwatchHistory");
    loadHistory();
}


// Load history on start
function loadHistory() {
    historyList.innerHTML = "";
    let history = JSON.parse(localStorage.getItem("stopwatchHistory") || "[]");

    history.forEach((s, i) => {
        let li = document.createElement("li");
        li.innerHTML = `
            <b>Session ${i + 1}</b><br>
            Time: ${s.time} <br>
            Date: ${s.date} <br>

            <button class="deleteBtn" data-id="${i}">Delete</button>
        `;
        historyList.appendChild(li);
    });
}


loadHistory();
document.addEventListener("click", (e) => {
    if (e.target.classList.contains("deleteBtn")) {
        let id = e.target.dataset.id;

        let history = JSON.parse(localStorage.getItem("stopwatchHistory") || "[]");

        history.splice(id, 1); // remove only clicked session

        localStorage.setItem("stopwatchHistory", JSON.stringify(history));

        loadHistory();
    }
});


// Theme Toggle

const themeToggle = document.getElementById("themeToggle");

themeToggle.onclick = () => {
    document.body.classList.toggle("dark");

    localStorage.setItem("theme",
        document.body.classList.contains("dark") ? "dark" : "light");
};

// Load theme
if (localStorage.getItem("theme") === "dark") {
    document.body.classList.add("dark");
}

