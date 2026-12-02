
// ==========================================
// NAUTILUS BELLOWS - G1378
// COMPLETE GAME ENGINE
// SHORTER MISSIONS + LOWER PRESSURE
// ==========================================

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
const $ = id => document.getElementById(id);

const screens = [
    "menuScreen",
    "levelScreen",
    "instructionScreen",
    "gameScreen",
    "pauseScreen",
    "endScreen"
];

const settings = {
    1: {
        time: 60,
        count: 2,
        decay: 1.5,
        heatBonus: 23,
        pressureCost: 30,
        pressureGain: 10,
        startingPressure: 20,
        comboTime: 1,
        description: "Training chamber. Learn to operate the two-node bellows system.",
        objective: "Keep both underwater hearths burning until the countdown reaches zero.",
        steps: [
            "Select the first bellows node using key 1.",
            "Press SPACE to compress its air bladder.",
            "Press E to transfer compressed air into its connected hearth.",
            "Repeat for the second hearth using key 2.",
            "Keep both temperature levels above zero until the timer expires.",
            "Perform successful supplies consecutively to build combos."
        ]
    },

    2: {
        time: 80,
        count: 4,
        decay: 2.1,
        heatBonus: 22,
        pressureCost: 30,
        pressureGain: 8,
        startingPressure: 15,
        comboTime: 2,
        description: "Advanced chamber. Four connected hearths are operating under dangerous pressure.",
        objective: "Keep all four underwater hearths burning while surviving active pressure gradients.",
        steps: [
            "Select a bellows node using keys 1, 2, 3 or 4.",
            "Press SPACE to compress the selected bladder.",
            "Press E to supply its connected hearth.",
            "Monitor all four temperature indicators.",
            "Avoid the temporarily blocked node when a depth gradient activates.",
            "Switch to another available node while the hazard is active.",
            "Keep all four hearths alive until the timer reaches zero."
        ]
    }
};

// ==========================================
// GAME STATE
// ==========================================

let level = 1;
let running = false;
let paused = false;
let gameEnded = false;

let timer = 60;
let score = 0;
let combo = 0;
let bestCombo = 0;

let selected = 0;

let hearths = [];
let particles = [];
let bubbles = [];

let lastTime = 0;
let animationTime = 0;
let lastAction = 0;

let hazardClock = 0;
let hazardDuration = 0;
let hazardNode = -1;

let gameSession = 0;

// ==========================================
// SCREEN MANAGEMENT
// ==========================================

function showScreen(id) {
    screens.forEach(screen => {
        $(screen).classList.add("hidden");
    });

    $(id).classList.remove("hidden");
}

function showMessage(message) {
    const el = $("floatingMessage");

    el.textContent = message;
    el.classList.remove("show");

    void el.offsetWidth;

    el.classList.add("show");
}

function openInstructions() {
    const data = settings[level];

    $("instructionEyebrow").textContent =
        "MISSION 0" + level + " // BRIEFING";

    $("instructionTitle").textContent =
        level === 1 ? "THE FIRST IGNITION" : "CRUSHING DEPTH";

    $("instructionDescription").textContent =
        data.description;

    $("instructionObjective").textContent =
        data.objective;

    const steps = $("instructionSteps");
    steps.innerHTML = "";

    data.steps.forEach(step => {
        const li = document.createElement("li");
        li.textContent = step;
        steps.appendChild(li);
    });

    $("instructionBackBtn").onclick = () => {
        if (paused) {
            showScreen("pauseScreen");
        } else {
            showScreen("levelScreen");
        }
    };

    $("startLevelBtn").onclick = () => {
        if (paused) {
            resumeGame();
        } else {
            startGame();
        }
    };

    showScreen("instructionScreen");
}

// ==========================================
// MAIN MENU
// ==========================================

$("playBtn").onclick = () => {
    paused = false;
    showScreen("levelScreen");
};

$("instructionsBtn").onclick = () => {
    level = 1;
    paused = false;
    openInstructions();
};

$("levelBackBtn").onclick = () => {
    showScreen("menuScreen");
};

$("level1Btn").onclick = () => {
    level = 1;
    paused = false;
    openInstructions();
};

$("level2Btn").onclick = () => {
    level = 2;
    paused = false;
    openInstructions();
};

// ==========================================
// START GAME
// ==========================================

function startGame() {
    const data = settings[level];

    gameSession++;

    timer = data.time;
    score = 0;
    combo = 0;
    bestCombo = 0;

    selected = 0;

    animationTime = 0;
    lastAction = 0;

    hazardClock = 0;
    hazardDuration = 0;
    hazardNode = -1;

    particles = [];
    bubbles = [];
    hearths = [];

    for (let i = 0; i < data.count; i++) {
        hearths.push({
            pressure: data.startingPressure,
            heat: 72,
            alive: true,
            x: 0,
            y: 0
        });
    }

    running = true;
    paused = false;
    gameEnded = false;

    $("hudLevel").textContent = "LEVEL 0" + level;

    $("missionText").textContent =
        "KEEP ALL " + data.count + " HEARTHS ALIVE";

    $("hazardText").textContent =
        level === 1
            ? "DEPTH GRADIENT: INACTIVE"
            : "DEPTH GRADIENT: MONITOR";

    $("nextLevelBtn").style.display =
        level === 1 ? "block" : "none";

    buildHearthHUD();

    showScreen("gameScreen");
    updateHUD();

    lastTime = performance.now();

    const session = gameSession;

    requestAnimationFrame(timestamp => {
        gameLoop(timestamp, session);
    });
}

// ==========================================
// HEARTH HUD
// ==========================================

function buildHearthHUD() {
    const grid = $("hearthGrid");
    grid.innerHTML = "";

    hearths.forEach((h, i) => {
        const card = document.createElement("div");

        card.className = "hearth-card";
        card.id = "hearthCard" + i;

        card.innerHTML = `
            <small>HEARTH 0${i + 1}</small>
            <strong id="heatText${i}">72%</strong>
            <div class="heat-bar">
                <div class="heat-fill" id="heatFill${i}"></div>
            </div>
        `;

        grid.appendChild(card);
    });
}

// ==========================================
// NODE SELECTION
// ==========================================

function isBlocked(index) {
    return level === 2 &&
        hazardDuration > 0 &&
        hazardNode === index;
}

function selectNode(index) {
    if (!running || paused || gameEnded) return;

    if (index < 0 || index >= hearths.length) return;

    if (isBlocked(index)) {
        showMessage("DEPTH GRADIENT BLOCKING NODE!");
        return;
    }

    selected = index;
    updateHUD();
}

// ==========================================
// PRESSURE COMPRESSION
// ==========================================

function pump() {
    if (!running || paused || gameEnded) return;

    const h = hearths[selected];
    const data = settings[level];

    if (!h || !h.alive) return;

    if (isBlocked(selected)) {
        showMessage("NODE BLOCKED!");
        return;
    }

    if (h.pressure >= 100) {
        showMessage("BLADDER FULL!");
        return;
    }

    h.pressure = Math.min(
        100,
        h.pressure + data.pressureGain
    );

    score += 5;
    lastAction = performance.now();

    createParticles(
        h.x,
        230,
        "#42e5f5",
        10
    );

    showMessage(
        "PRESSURE COMPRESSED +" + data.pressureGain
    );

    updateHUD();
}

// ==========================================
// SUPPLY HEARTH
// ==========================================

function supply() {
    if (!running || paused || gameEnded) return;

    const h = hearths[selected];
    const data = settings[level];

    if (!h || !h.alive) return;

    if (isBlocked(selected)) {
        showMessage("SUPPLY LINE BLOCKED!");
        return;
    }

    if (h.pressure < data.pressureCost) {
        showMessage("INSUFFICIENT PRESSURE!");
        return;
    }

    h.pressure -= data.pressureCost;

    h.heat = Math.min(
        100,
        h.heat + data.heatBonus
    );

    combo++;
    bestCombo = Math.max(bestCombo, combo);

    score += 100 + combo * 20;

    timer += data.comboTime;

    lastAction = performance.now();

    createParticles(
        h.x,
        400,
        "#ff9c45",
        20
    );

    showMessage(
        "CLEAN PASS! COMBO x" + combo +
        "  +" + data.comboTime + " SEC"
    );

    updateHUD();
}

// ==========================================
// MOUSE CONTROLS
// ==========================================

canvas.addEventListener("click", e => {
    if (!running || paused || gameEnded) return;

    const rect = canvas.getBoundingClientRect();

    const x = (e.clientX - rect.left) *
        (canvas.width / rect.width);

    const y = (e.clientY - rect.top) *
        (canvas.height / rect.height);

    if (y < 100 || y > 410) return;

    let nearest = -1;
    let distance = Infinity;

    hearths.forEach((h, i) => {
        const d = Math.abs(x - h.x);

        if (d < distance) {
            distance = d;
            nearest = i;
        }
    });

    if (nearest !== -1 && distance < 100) {
        selectNode(nearest);
    }
});

// ==========================================
// BUTTON CONTROLS
// ==========================================

$("pumpBtn").onclick = pump;
$("supplyBtn").onclick = supply;
$("pauseBtn").onclick = pauseGame;

// ==========================================
// KEYBOARD CONTROLS
// ==========================================

document.addEventListener("keydown", e => {
    if (e.repeat) return;

    // Let focused buttons handle Space through their native click behaviour.
    // This prevents a keyboard action and a button click from firing together.
    const focusedButton = e.target instanceof Element
        ? e.target.closest("button")
        : null;

    if (e.code === "Space" && focusedButton) return;

    if (e.code === "Space") {
        if (running && !paused) {
            e.preventDefault();
            pump();
        }
    }

    if (e.key.toLowerCase() === "e") {
        supply();
    }

    if (
        e.key.toLowerCase() === "p" ||
        e.key === "Escape"
    ) {
        if (running && !gameEnded) {
            if (paused) {
                resumeGame();
            } else {
                pauseGame();
            }
        }
    }

    if (["1", "2", "3", "4"].includes(e.key)) {
        selectNode(Number(e.key) - 1);
    }

    if (e.key.toLowerCase() === "a") {
        selectNode(
            (selected - 1 + hearths.length) % hearths.length
        );
    }

    if (e.key.toLowerCase() === "d") {
        selectNode(
            (selected + 1) % hearths.length
        );
    }
});

// ==========================================
// PAUSE SYSTEM
// ==========================================

function pauseGame() {
    if (!running || gameEnded || paused) return;

    paused = true;
    showScreen("pauseScreen");
}

function resumeGame() {
    if (!running || gameEnded || !paused) return;

    paused = false;
    lastTime = performance.now();

    showScreen("gameScreen");

    const session = gameSession;

    requestAnimationFrame(timestamp => {
        gameLoop(timestamp, session);
    });
}

$("resumeBtn").onclick = resumeGame;

$("pauseInstructionsBtn").onclick = () => {
    if (!running || gameEnded) return;

    paused = true;
    openInstructions();
};

$("quitBtn").onclick = () => {
    gameSession++;
    running = false;
    paused = false;
    showScreen("menuScreen");
};

// ==========================================
// GAME LOOP
// ==========================================

function gameLoop(timestamp, session) {
    if (
        session !== gameSession ||
        !running ||
        paused ||
        gameEnded
    ) return;

    const dt = Math.min(
        (timestamp - lastTime) / 1000,
        0.05
    );

    lastTime = timestamp;
    animationTime += dt;

    updateGame(dt);

    if (running && !gameEnded) {
        drawGame();

        requestAnimationFrame(next => {
            gameLoop(next, session);
        });
    }
}

// ==========================================
// GAME UPDATE
// ==========================================

function updateGame(dt) {
    const data = settings[level];

    timer -= dt;

    hearths.forEach(h => {
        h.heat = Math.max(
            0,
            h.heat - data.decay * dt
        );

        if (h.heat <= 0) {
            h.alive = false;
        }
    });

    if (
        combo > 0 &&
        performance.now() - lastAction > 4500
    ) {
        combo = 0;
    }

    // LEVEL 2 HAZARDS
    if (level === 2) {
        hazardClock += dt;

        if (hazardDuration > 0) {
            hazardDuration -= dt;

            if (hazardDuration <= 0) {
                hazardDuration = 0;
                hazardNode = -1;
                showMessage("DEPTH GRADIENT CLEARED!");
            }

        } else if (hazardClock >= 9) {
            hazardClock = 0;

            hazardNode = Math.floor(
                Math.random() * hearths.length
            );

            hazardDuration = 4;

            if (selected === hazardNode) {
                showMessage("DEPTH GRADIENT! SWITCH NODE!");
            }
        }

        $("hazardText").textContent =
            hazardDuration > 0
                ? "WARNING: NODE 0" + (hazardNode + 1) + " BLOCKED"
                : "DEPTH GRADIENT: MONITOR";
    }

    updateParticles(dt);
    updateBubbles(dt);
    updateHUD();

    if (hearths.some(h => h.heat <= 0)) {
        endGame(false);
        return;
    }

    if (timer <= 0) {
        timer = 0;
        endGame(true);
    }
}

// ==========================================
// HUD UPDATE
// ==========================================

function updateHUD() {
    $("timer").textContent =
        Math.max(0, timer).toFixed(1);

    $("score").textContent =
        String(score).padStart(5, "0");

    $("combo").textContent = "x" + combo;

    const h = hearths[selected];
    if (!h) return;

    $("selectedName").textContent =
        "BELLOWS 0" + (selected + 1);

    const data = settings[level];

    $("selectedStatus").textContent =
        isBlocked(selected)
            ? "DEPTH GRADIENT BLOCKED"
            : h.pressure >= 100
                ? "BLADDER FULL"
                : h.pressure >= data.pressureCost
                    ? "READY TO SUPPLY"
                    : "READY FOR COMPRESSION";

    $("pressureFill").style.width =
        h.pressure + "%";
    $("pressureFill").setAttribute("aria-valuenow", String(Math.round(h.pressure)));

    $("pressureValue").textContent =
        Math.round(h.pressure) + "%";

    hearths.forEach((hearth, i) => {
        const text = $("heatText" + i);
        const fill = $("heatFill" + i);
        const card = $("hearthCard" + i);

        if (!text || !fill || !card) return;

        text.textContent =
            Math.round(hearth.heat) + "%";

        fill.style.width = hearth.heat + "%";

        card.classList.toggle(
            "selected",
            i === selected
        );

        text.style.color =
            hearth.heat <= 25
                ? "#ff526b"
                : "#ff9c45";
    });
}

// ==========================================
// END GAME
// ==========================================

function endGame(won) {
    running = false;
    paused = false;
    gameEnded = true;

    if (won) {
        score += 500 * hearths.length;

        $("endEyebrow").textContent = "MISSION SUCCESS";
        $("endTitle").textContent = "FORGES PRESERVED";
        $("endTitle").style.color = "#42e5f5";

        $("endDescription").textContent =
            "Excellent engineering. All hearths survived the mission. The abyssal forge remains operational.";

        $("nextLevelBtn").style.display =
            level === 1 ? "block" : "none";

    } else {
        $("endEyebrow").textContent = "MISSION FAILURE";
        $("endTitle").textContent = "FORGE EXTINGUISHED";
        $("endTitle").style.color = "#ff526b";

        $("endDescription").textContent =
            "One or more hearths lost their required temperature. Review your pressure management and try again.";

        $("nextLevelBtn").style.display = "none";
    }

    $("finalScore").textContent = score;
    $("finalCombo").textContent = "x" + bestCombo;

    let personalBest = score;

    // Keep the mission report usable if browser storage is unavailable.
    try {
        const previousBest = Number(
            localStorage.getItem("nautilusBest") || 0
        );

        personalBest = Math.max(score, previousBest);

        if (score > previousBest) {
            localStorage.setItem("nautilusBest", String(score));
        }
    } catch (error) {
        console.warn("Personal best could not be saved in this browser.", error);
    }

    const personalBestElement = $("personalBest");
    if (personalBestElement) {
        personalBestElement.textContent = personalBest;
    }

    showScreen("endScreen");
}

$("retryBtn").onclick = startGame;

$("nextLevelBtn").onclick = () => {
    level = 2;
    paused = false;
    openInstructions();
};

$("endMenuBtn").onclick = () => {
    gameSession++;
    running = false;
    paused = false;
    showScreen("menuScreen");
};

// ==========================================
// PARTICLE SYSTEM
// ==========================================

function createParticles(x, y, color, amount) {
    for (let i = 0; i < amount; i++) {
        particles.push({
            x,
            y,
            vx: (Math.random() - 0.5) * 100,
            vy: (Math.random() - 0.5) * 100,
            size: Math.random() * 4 + 2,
            life: 1,
            color
        });
    }
}

function updateParticles(dt) {
    particles.forEach(p => {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.life -= dt;
    });

    particles = particles.filter(p => p.life > 0);
}

function drawParticles() {
    particles.forEach(p => {
        ctx.globalAlpha = Math.max(0, p.life);
        ctx.fillStyle = p.color;
        ctx.shadowBlur = 15;
        ctx.shadowColor = p.color;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
    });

    ctx.globalAlpha = 1;
    ctx.shadowBlur = 0;
}

// ==========================================
// BUBBLE SYSTEM
// ==========================================

function createBubble() {
    bubbles.push({
        x: Math.random() * canvas.width,
        y: canvas.height + 10,
        size: Math.random() * 4 + 1,
        speed: Math.random() * 30 + 15,
        drift: Math.random() * 15 - 7
    });
}

function updateBubbles(dt) {
    if (Math.random() < 0.15) {
        createBubble();
    }

    bubbles.forEach(b => {
        b.y -= b.speed * dt;
        b.x += Math.sin(animationTime + b.y) * b.drift * dt;
    });

    bubbles = bubbles.filter(b => b.y > -10);
}

function drawBubbles() {
    bubbles.forEach(b => {
        ctx.strokeStyle = "rgba(130,220,245,.45)";
        ctx.lineWidth = 1;

        ctx.beginPath();
        ctx.arc(b.x, b.y, b.size, 0, Math.PI * 2);
        ctx.stroke();
    });
}

// ==========================================
// BACKGROUND
// ==========================================

function drawBackground() {
    const gradient = ctx.createLinearGradient(
        0, 0, 0, canvas.height
    );

    gradient.addColorStop(0, "#071c2c");
    gradient.addColorStop(.55, "#092638");
    gradient.addColorStop(1, "#020a12");

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    for (let i = 0; i < 4; i++) {
        const x = 120 + i * 300;

        const glow = ctx.createRadialGradient(
            x, 0, 10,
            x, 100, 260
        );

        glow.addColorStop(0, "rgba(40,150,190,.12)");
        glow.addColorStop(1, "transparent");

        ctx.fillStyle = glow;
        ctx.fillRect(x - 260, 0, 520, 350);
    }

    ctx.fillStyle = "#081521";
    ctx.beginPath();
    ctx.moveTo(0, 470);

    for (let x = 0; x <= 1100; x += 100) {
        ctx.lineTo(x, 470 + Math.sin(x * .02) * 15);
    }

    ctx.lineTo(1100, 560);
    ctx.lineTo(0, 560);
    ctx.fill();

    for (let i = 0; i < 14; i++) {
        const x = i * 90;

        ctx.fillStyle = "#102b3b";
        ctx.beginPath();

        ctx.ellipse(
            x, 495 + Math.sin(i) * 12,
            35, 16, 0, 0, Math.PI * 2
        );

        ctx.fill();
    }

    ctx.strokeStyle = "rgba(66,229,245,.04)";
    ctx.lineWidth = 1;

    for (let x = 0; x < 1100; x += 55) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, 470);
        ctx.stroke();
    }
}

// ==========================================
// PIPE SYSTEM
// ==========================================

function drawPipe(x1, y1, x2, y2, active) {
    ctx.lineWidth = 12;
    ctx.strokeStyle = "#152c39";

    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();

    ctx.lineWidth = 3;
    ctx.strokeStyle = active ? "#42e5f5" : "#285064";

    if (active) {
        ctx.shadowBlur = 12;
        ctx.shadowColor = "#42e5f5";
    }

    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();

    ctx.shadowBlur = 0;
}

// ==========================================
// BELLOWS MACHINE
// ==========================================

function drawBellows(x, y, index, h) {
    const blocked = isBlocked(index);
    const selectedNode = selected === index;
    const pressureScale = h.pressure / 100;

    ctx.save();
    ctx.translate(x, y);

    ctx.fillStyle = "#172e3c";
    ctx.fillRect(-58, 65, 116, 20);

    ctx.fillStyle = "#3b6477";
    ctx.fillRect(-48, 68, 96, 5);

    ctx.fillStyle = "#142c3a";
    ctx.strokeStyle = "#658b9c";
    ctx.lineWidth = 3;

    ctx.beginPath();
    ctx.roundRect(-35, -50, 70, 110, 8);
    ctx.fill();
    ctx.stroke();

    const bladderHeight = 30 + pressureScale * 30;

    const bladderGradient = ctx.createLinearGradient(
        0, -40, 0, 50
    );

    bladderGradient.addColorStop(0, "#2a9fbd");
    bladderGradient.addColorStop(1, "#07536c");

    ctx.fillStyle = blocked ? "#59333b" : bladderGradient;

    ctx.beginPath();
    ctx.ellipse(0, 5, 26, bladderHeight, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = selectedNode ? "#42e5f5" : "#376f82";
    ctx.lineWidth = 2;

    ctx.beginPath();
    ctx.ellipse(0, 5, 26, bladderHeight, 0, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = "#a8bac0";
    ctx.fillRect(-8, -58, 16, 20);

    ctx.fillStyle = "#607d88";
    ctx.fillRect(-16, -65, 32, 9);

    ctx.fillStyle = "#06111a";
    ctx.fillRect(-29, -32, 58, 6);

    ctx.fillStyle = blocked ? "#ff526b" : "#42e5f5";
    ctx.fillRect(-29, -32, 58 * pressureScale, 6);

    if (selectedNode) {
        ctx.strokeStyle = "#42e5f5";
        ctx.shadowColor = "#42e5f5";
        ctx.shadowBlur = 20;
        ctx.strokeRect(-65, -80, 130, 175);
        ctx.shadowBlur = 0;
    }

    if (blocked) {
        ctx.fillStyle = "rgba(255,50,80,.2)";
        ctx.fillRect(-65, -80, 130, 175);

        ctx.fillStyle = "#ff526b";
        ctx.font = "bold 12px Orbitron";
        ctx.textAlign = "center";
        ctx.fillText("BLOCKED", 0, -90);
    }

    ctx.fillStyle = "#b6dce8";
    ctx.font = "11px Orbitron";
    ctx.textAlign = "center";
    ctx.fillText("NODE 0" + (index + 1), 0, 115);

    ctx.restore();
}

// ==========================================
// FORGE
// ==========================================

function drawForge(x, y, h, index) {
    const heat = h.heat / 100;

    ctx.save();
    ctx.translate(x, y);

    ctx.fillStyle = "#182d39";
    ctx.strokeStyle = "#57798a";
    ctx.lineWidth = 4;

    ctx.beginPath();
    ctx.roundRect(-62, -60, 124, 125, 10);
    ctx.fill();
    ctx.stroke();

    const glow = ctx.createRadialGradient(
        0, 0, 3,
        0, 0, 65
    );

    glow.addColorStop(
        0,
        `rgba(255,${100 + heat * 100},40,${.2 + heat * .65})`
    );

    glow.addColorStop(1, "rgba(255,70,20,0)");

    ctx.fillStyle = glow;
    ctx.fillRect(-80, -85, 160, 160);

    ctx.fillStyle = "#100c0a";

    ctx.beginPath();
    ctx.roundRect(-38, -36, 76, 75, 5);
    ctx.fill();

    if (heat > 0) {
        const flicker = Math.sin(animationTime * 12 + index) * 5;

        ctx.shadowColor = "#ff812e";
        ctx.shadowBlur = 25;

        ctx.fillStyle = heat < .25 ? "#ff432d" : "#ff8b34";

        ctx.beginPath();
        ctx.moveTo(-27, 30);

        ctx.quadraticCurveTo(-42, -5 + flicker, -12, -27 - flicker);
        ctx.quadraticCurveTo(-15, 5, 0, -40 - flicker);
        ctx.quadraticCurveTo(40, 0 + flicker, 27, 30);

        ctx.fill();

        ctx.fillStyle = "#ffe09a";
        ctx.beginPath();
        ctx.ellipse(0, 17, 11, 18, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.shadowBlur = 0;
    }

    ctx.fillStyle = "#d8edf4";
    ctx.font = "bold 13px Orbitron";
    ctx.textAlign = "center";
    ctx.fillText(Math.round(h.heat) + "%", 0, 85);

    ctx.fillStyle = "#88aaba";
    ctx.font = "10px Orbitron";
    ctx.fillText("HEARTH 0" + (index + 1), 0, 105);

    ctx.restore();
}

// ==========================================
// DRAW COMPLETE SCENE
// ==========================================

function drawGame() {
    drawBackground();

    ctx.fillStyle = "#0d2635";
    ctx.fillRect(30, 420, 1040, 12);

    const count = hearths.length;
    const spacing = 210;
    const startX = count === 2 ? 340 : 170;

    hearths.forEach((h, i) => {
        const x = startX + i * spacing;

        h.x = x;
        h.y = 240;

        drawPipe(x, 325, x, 395, h.pressure > 0);
        drawBellows(x, 230, i, h);
        drawForge(x, 410, h, i);
    });

    ctx.fillStyle = "rgba(66,229,245,.65)";
    ctx.font = "11px Orbitron";
    ctx.textAlign = "left";

    ctx.fillText(
        "ABYSSAL TRENCH // PRESSURE CHAMBER",
        25,
        30
    );

    if (level === 2 && hazardDuration > 0) {
        const x = hearths[hazardNode]?.x || 0;

        const hazard = ctx.createRadialGradient(
            x, 230, 10,
            x, 230, 120
        );

        hazard.addColorStop(0, "rgba(255,40,80,.22)");
        hazard.addColorStop(1, "rgba(255,40,80,0)");

        ctx.fillStyle = hazard;
        ctx.fillRect(x - 130, 100, 260, 300);

        ctx.strokeStyle = "rgba(255,70,100,.65)";
        ctx.setLineDash([8, 7]);
        ctx.strokeRect(x - 70, 130, 140, 190);
        ctx.setLineDash([]);
    }

    drawParticles();
    drawBubbles();
}

// ==========================================
// INITIALIZE
// ==========================================

showScreen("menuScreen");

console.log("NAUTILUS BELLOWS SYSTEM READY");
