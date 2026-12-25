const stations = [
  { name: "Mixing",    time: 10, machines: 1 },
  { name: "Filling",   time: 18, machines: 1 },
  { name: "Packing",   time: 12, machines: 1 },
  { name: "Labelling", time: 8,  machines: 1 }
].map(s => ({ ...s, queue: 0, progress: 0 }));

let finished = 0;
const line = document.getElementById("line");

// Units per hour a station can handle
const capacity = s => (3600 / s.time) * s.machines;

// Create one card per station
stations.forEach((s, i) => {
  const card = document.createElement("div");
  card.className = "station";
  card.innerHTML = `
    <h3>${s.name}</h3>
    <div class="queue"></div><small>units waiting</small>
    <p class="info"></p>
    <label>Seconds per unit
      <input type="range" min="2" max="30" value="${s.time}" data-key="time">
    </label>
    <label>Machines
      <input type="range" min="1" max="5" value="${s.machines}" data-key="machines">
    </label>`;

  card.addEventListener("input", e => {
    stations[i][e.target.dataset.key] = Number(e.target.value);
    render();
  });

  line.appendChild(card);
});

function simulate(seconds) {
  // Go backwards so a unit moves only one station per step
  for (let i = stations.length - 1; i >= 0; i--) {
    const s = stations[i];
    const available = i === 0 ? Infinity : s.queue;

    s.progress += (s.machines / s.time) * seconds;
    const done = Math.min(Math.floor(s.progress), available);
    s.progress = Math.min(s.progress - done, 1);

    if (i > 0) s.queue -= done;
    if (i < stations.length - 1) stations[i + 1].queue += done;
    else finished += done;
  }
}

function render() {
  const slowest = Math.min(...stations.map(capacity));

  [...line.children].forEach((card, i) => {
    const s = stations[i];
    card.classList.toggle("bottleneck", capacity(s) === slowest);
    card.querySelector(".queue").textContent = i === 0 ? "∞" : s.queue;
    card.querySelector(".info").textContent =
      `${s.time}s × ${s.machines} machine(s) = ${Math.round(capacity(s))}/hour`;
  });

  document.getElementById("summary").textContent =
    `Finished: ${finished} units | Line capacity: ${Math.round(slowest)} units/hour`;
}

// Reset button
document.getElementById("reset").addEventListener("click", () => {
  finished = 0;
  stations.forEach(s => {
    s.queue = 0;
    s.progress = 0;
  });
  render();
});

setInterval(() => { simulate(5); render(); }, 200);
render();
// Smart Suggestion
const box = document.createElement("p");
box.style.fontSize = "20px";
box.style.color = "#facc15";
line.before(box);

function suggest() {
  const caps = stations.map(capacity);
  const now = Math.min(...caps);
  const i = caps.indexOf(now);
  const s = stations[i];

  if (s.machines >= 5) {
    box.textContent = `💡 ${s.name} already has 5 machines. Reduce its seconds per unit.`;
    return;
  }

  // Check the output if we add one machine
  caps[i] = capacity({ ...s, machines: s.machines + 1 });
  const after = Math.min(...caps);

  if (after > now) {
    box.textContent = `💡 Add 1 machine at ${s.name}. Output goes from ${Math.round(now)} to ${Math.round(after)} per hour.`;
  } else {
    box.textContent = "💡 Two or more stations are equally slow. Improve all of them.";
  }
}

setInterval(suggest, 200);
suggest();