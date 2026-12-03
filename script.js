
const participants = [];
const winners = [];

let isSpinning = false;
let spinInterval = null;
let activeMode = "picker";
let wheelRotation = 0;
let animationFrame = null;

const $ = id => document.getElementById(id);

const nameInput = $("nameInput");
const bulkInput = $("bulkInput");
const participantList = $("participantList");
const participantCount = $("participantCount");
const winnerName = $("winnerName");
const remainingInfo = $("remainingInfo");

const startBtn = $("startBtn");
const stopBtn = $("stopBtn");
const spinBtn = $("spinBtn");

const canvas = $("wheelCanvas");
const ctx = canvas.getContext("2d");

const colors = [
  "#7952CF", "#38265E", "#A17BFF", "#514078",
  "#6845A9", "#302144", "#9166E8", "#47316B",
  "#7553B8", "#40305A"
];

const TAU = Math.PI * 2;

// MODE SELECTOR
document.querySelectorAll(".mode-btn").forEach(button => {
  button.addEventListener("click", () => {
    if (isSpinning) return;

    activeMode = button.dataset.mode;

    document.querySelectorAll(".mode-btn").forEach(btn => {
      btn.classList.toggle("active", btn === button);
    });

    $("pickerMode").classList.toggle(
      "hidden", activeMode !== "picker"
    );

    $("rouletteMode").classList.toggle(
      "hidden", activeMode !== "roulette"
    );

    $("modeInfo").textContent =
      activeMode === "picker" ? "NAME PICKER" : "ROULETTE";

    if (activeMode === "roulette") {
      drawWheel();
    }
  });
});

// ADD PARTICIPANT
$("participantForm").addEventListener("submit", e => {
  e.preventDefault();

  const name = nameInput.value.trim();
  if (!name || isSpinning) return;

  participants.push(name);
  nameInput.value = "";

  renderParticipants();
  drawWheel();
});

// IMPORT PARTICIPANTS
$("importBtn").addEventListener("click", () => {
  if (isSpinning) return;

  const names = bulkInput.value
    .split(/\r?\n/)
    .map(name => name.trim())
    .filter(Boolean);

  if (!names.length) {
    alert("Masukkan nama peserta terlebih dahulu!");
    return;
  }

  participants.push(...names);
  bulkInput.value = "";

  renderParticipants();
  drawWheel();
});

// RENDER PARTICIPANTS
function renderParticipants() {
  participantList.innerHTML = "";

  participantCount.textContent = participants.length;
  remainingInfo.textContent =
    `${participants.length} PARTICIPANTS LEFT`;

  if (!participants.length) {
    participantList.innerHTML =
      '<div class="empty">Belum ada peserta.</div>';
  }

  participants.forEach((name, index) => {
    const item = document.createElement("div");
    item.className = "participant-item";

    const label = document.createElement("span");
    label.textContent = `${index + 1}. ${name}`;

    const remove = document.createElement("button");
    remove.textContent = "×";
    remove.title = "Hapus peserta";

    remove.addEventListener("click", () => {
      if (isSpinning) return;

      participants.splice(index, 1);
      renderParticipants();
      drawWheel();
    });

    item.append(label, remove);
    participantList.appendChild(item);
  });

  startBtn.disabled = isSpinning || !participants.length;
  spinBtn.disabled = isSpinning || !participants.length;
}

// SELECT WINNER
function chooseWinner(index) {
  const winner = participants[index];

  if (winner === undefined) return;

  participants.splice(index, 1);
  winners.push(winner);

  renderParticipants();
  renderWinners();
  drawWheel();

  return winner;
}

// NAME PICKER
startBtn.addEventListener("click", () => {
  if (isSpinning || !participants.length) return;

  isSpinning = true;
  startBtn.disabled = true;
  stopBtn.disabled = false;

  $("pickerLabel").textContent = "DRAWING IN PROGRESS...";
  $("pickerCaption").textContent = "Finding the lucky one...";
  winnerName.classList.add("spinning");

  spinInterval = setInterval(() => {
    const index = Math.floor(Math.random() * participants.length);
    winnerName.textContent = participants[index];
  }, 75);
});

stopBtn.addEventListener("click", () => {
  if (!isSpinning) return;

  clearInterval(spinInterval);
  isSpinning = false;

  const index = Math.floor(Math.random() * participants.length);
  const winner = chooseWinner(index);

  winnerName.classList.remove("spinning");
  winnerName.textContent = winner || "???";

  $("pickerLabel").textContent = "✦ WE HAVE A WINNER!";
  $("pickerCaption").textContent =
    winner ? `Congratulations, ${winner}!` : "No participants left.";

  stopBtn.disabled = true;
  startBtn.disabled = !participants.length;
});

// DRAW ROULETTE WHEEL
function drawWheel() {
  const size = canvas.width;
  const center = size / 2;
  const radius = center - 8;

  ctx.clearRect(0, 0, size, size);

  ctx.save();
  ctx.translate(center, center);
  ctx.rotate(wheelRotation);

  if (!participants.length) {
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, TAU);
    ctx.fillStyle = "#29213D";
    ctx.fill();

    ctx.fillStyle = "#FFFFFF";
    ctx.font = "bold 30px Inter, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("ADD NAMES", 0, 0);

    ctx.restore();
    return;
  }

  const slice = TAU / participants.length;

  participants.forEach((name, index) => {
    const start = -Math.PI / 2 + index * slice;
    const end = start + slice;

    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, radius, start, end);
    ctx.closePath();

    ctx.fillStyle = colors[index % colors.length];
    ctx.fill();

    ctx.strokeStyle = "#171321";
    ctx.lineWidth = 3;
    ctx.stroke();

    // Label
    ctx.save();

    ctx.rotate(start + slice / 2);
    ctx.textAlign = "right";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#FFFFFF";

    const fontSize = Math.max(
      10, Math.min(17, 210 / participants.length)
    );

    ctx.font = `bold ${fontSize}px Inter, sans-serif`;

    let label = name;
    const maxWidth = radius * 0.72;

    while (
      ctx.measureText(label).width > maxWidth &&
      label.length > 3
    ) {
      label = label.slice(0, -1);
    }

    if (label !== name) label += "...";

    ctx.fillText(label, radius - 22, 0);

    ctx.restore();
  });

  // Center hub
  ctx.beginPath();
  ctx.arc(0, 0, 36, 0, TAU);
  ctx.fillStyle = "#F5F0FF";
  ctx.fill();

  ctx.beginPath();
  ctx.arc(0, 0, 25, 0, TAU);
  ctx.fillStyle = "#211735";
  ctx.fill();

  ctx.fillStyle = "#BFA7FF";
  ctx.font = "bold 18px Inter, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("✦", 0, 0);

  ctx.restore();
}

// ROULETTE SPIN
spinBtn.addEventListener("click", () => {
  if (isSpinning || !participants.length) return;

  isSpinning = true;
  spinBtn.disabled = true;

  $("wheelCaption").textContent = "Good luck everyone!";

  // Determine winner before spinning
  const winnerIndex = Math.floor(
    Math.random() * participants.length
  );

  const slice = TAU / participants.length;

  // Center of selected segment
  const segmentCenter =
    -Math.PI / 2 + winnerIndex * slice + slice / 2;

  // Calculate rotation needed to align winner with top pointer
  const normalizedTarget =
    ((-Math.PI / 2 - segmentCenter) % TAU + TAU) % TAU;

  const currentNormalized =
    ((wheelRotation % TAU) + TAU) % TAU;

  const extraRotation =
    6 * TAU +
    ((normalizedTarget - currentNormalized + TAU) % TAU);

  const startRotation = wheelRotation;
  const finalRotation = wheelRotation + extraRotation;

  const duration = 5500;
  const startTime = performance.now();

  function animate(now) {
    const progress = Math.min(
      (now - startTime) / duration, 1
    );

    // Ease out cubic
    const ease = 1 - Math.pow(1 - progress, 4);

    wheelRotation =
      startRotation +
      (finalRotation - startRotation) * ease;

    drawWheel();

    if (progress < 1) {
      animationFrame = requestAnimationFrame(animate);
    } else {
      wheelRotation = finalRotation % TAU;
      drawWheel();

      const winner = chooseWinner(winnerIndex);

      $("wheelCaption").textContent =
        winner ? `✦ WINNER: ${winner} ✦` : "No participants left!";

      isSpinning = false;
      spinBtn.disabled = !participants.length;
      animationFrame = null;
    }
  }

  animationFrame = requestAnimationFrame(animate);
});

// WINNER HISTORY
function renderWinners() {
  const history = $("winnerHistory");
  history.innerHTML = "";

  if (!winners.length) {
    history.innerHTML =
      '<div class="empty">Belum ada pemenang.</div>';
    return;
  }

  winners.forEach((name, index) => {
    const item = document.createElement("div");
    item.className = "winner-item";

    const number = document.createElement("span");
    number.textContent = `#${index + 1}`;

    const label = document.createElement("strong");
    label.textContent = name;

    item.append(number, label);
    history.appendChild(item);
  });
}

// CLEAR PARTICIPANTS
$("clearBtn").addEventListener("click", () => {
  if (isSpinning) return;

  if (!confirm("Yakin ingin menghapus semua peserta?")) return;

  participants.length = 0;

  winnerName.textContent = "???";
  $("pickerLabel").textContent = "READY TO PICK";
  $("pickerCaption").textContent = "Your lucky moment starts here.";
  $("wheelCaption").textContent = "Ready to spin?";

  renderParticipants();
  drawWheel();
});

// RESET HISTORY
$("resetWinnersBtn").addEventListener("click", () => {
  if (!confirm("Hapus seluruh riwayat pemenang?")) return;

  winners.length = 0;
  renderWinners();
});

// INITIALIZE
renderParticipants();
renderWinners();
drawWheel();
