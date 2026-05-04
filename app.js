// Shared data loader and helpers for the standalone viewer.
// Data lives in ./data/*.json and is fetched once per page load.

const DATA = {
  board: null,
  reviews: null,
  traps: null,
  experiment: null,
  annotation: null,
};

async function fetchJSON(path) {
  const r = await fetch(path);
  if (!r.ok) throw new Error(`${path}: ${r.status}`);
  return r.json();
}

async function fetchText(path) {
  const r = await fetch(path);
  if (!r.ok) throw new Error(`${path}: ${r.status}`);
  return r.text();
}

async function loadAll() {
  const [board, reviews, traps, experiment, annotation] = await Promise.all([
    fetchJSON("data/semantic_discovery_board.json"),
    fetchJSON("data/review_findings.json"),
    fetchJSON("data/trap_findings.json"),
    fetchJSON("data/experiment_understanding.json"),
    fetchText("data/dataset_annotation.yaml"),
  ]);
  DATA.board = board;
  DATA.reviews = reviews;
  DATA.traps = traps;
  DATA.experiment = experiment;
  DATA.annotation = annotation;
  return DATA;
}

function escape(s) {
  return String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function verdictBadge(v) {
  const cls = ({ fail: "fail", warn: "warn", pass: "pass" })[v] || "muted";
  return `<span class="badge ${cls}">${escape(v || "?")}</span>`;
}

function confidenceBar(c) {
  if (c == null || isNaN(c)) return "";
  const pct = Math.round(c * 100);
  const cls = c < 0.5 ? "confidence-vlow" : c < 0.75 ? "confidence-low" : "";
  return `<span class="confidence ${cls}"><div style="width:${pct}%"></div></span><span class="small muted">${pct}%</span>`;
}

function getQueryParam(name) {
  return new URLSearchParams(window.location.search).get(name);
}

function setActiveNav() {
  const path = window.location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll("header nav a").forEach((a) => {
    const href = a.getAttribute("href");
    if (href === path || (path === "" && href === "index.html")) {
      a.classList.add("active");
    }
  });
}

document.addEventListener("DOMContentLoaded", setActiveNav);
