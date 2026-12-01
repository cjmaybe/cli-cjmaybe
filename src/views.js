import { createRequire } from "node:module";
import readline from "node:readline";
import boxen from "boxen";
import chalk from "chalk";
import figlet from "figlet";
import ansiShadow from "figlet/importable-fonts/ANSI Shadow.js";
import { profile } from "./profile.js";
import { catArt } from "./cat.js";
import { bubbleArt } from "./bubble.js";

const pkg = createRequire(import.meta.url)("../package.json");

// ⏱  Pacing: raise these numbers to slow things down, lower to speed up.
export const TIMING = {
  charMs: 34,        // ms per typed character
  lineGapMs: 900,    // pause after each intro line
  afterIntroMs: 1100 // pause before the card appears
};

figlet.parseFont("ANSI Shadow", ansiShadow);

const accent = chalk.hex("#cba6f7");

// Clickable link (OSC 8): ctrl/cmd + click works in Windows Terminal, iTerm2, VS Code...
export const link = (href, text) => `\u001b]8;;${href}\u0007${text}\u001b]8;;\u0007`;
const ANSI = /\u001b\[[0-9;]*m|\u001b\]8;;[^\u0007\u001b]*(?:\u0007|\u001b\\)/g;
const visibleLength = (s) => s.replace(ANSI, "").length;

// Press any key during the animation to skip it.
export const makeSkipper = () => {
  const state = { skipped: false };
  const stdin = process.stdin;
  if (!stdin.isTTY) return { state, stop() {} };
  readline.emitKeypressEvents(stdin);
  stdin.setRawMode(true);
  stdin.resume();
  const onKey = (_, key) => {
    if (key && key.ctrl && key.name === "c") {
      process.stdout.write("\x1B[?25h\n");
      process.exit(0);
    }
    state.skipped = true;
  };
  stdin.on("keypress", onKey);
  return {
    state,
    stop() {
      stdin.removeListener("keypress", onKey);
      stdin.setRawMode(false);
      stdin.pause();
    },
  };
};

const makeClock = (fast, state) => {
  const isFast = () => fast || state.skipped;
  const wait = async (ms) => {
    let left = ms;
    while (left > 0 && !isFast()) {
      const step = Math.min(30, left);
      await new Promise((r) => setTimeout(r, step));
      left -= step;
    }
  };
  const type = async (text, color = chalk.white, speed = TIMING.charMs) => {
    for (let i = 0; i < text.length; i++) {
      if (isFast()) {
        process.stdout.write(color(text.slice(i)));
        break;
      }
      process.stdout.write(color(text[i]));
      await wait(speed);
    }
    process.stdout.write("\n");
  };
  return { isFast, wait, type };
};

export const spinner = async (text, doneText, clock, fast) => {
  const frames = ["⠋", "⠙", "⠹", "⠸", "⠼", "⠴", "⠦", "⠧", "⠇", "⠏"];
  if (fast || !process.stdout.isTTY) {
    console.log(`${chalk.greenBright("👾")} ${doneText}`);
    return;
  }
  process.stdout.write("\x1B[?25l");
  let i = 0;
  const t = setInterval(() => {
    process.stdout.write(`\r${accent(frames[i++ % frames.length])} ${text}`);
  }, 80);
  await clock.wait(1300);
  clearInterval(t);
  process.stdout.write(`\r\x1B[K${chalk.greenBright("👾")} ${doneText}\n`);
  process.stdout.write("\x1B[?25h");
};

export const intro = async (fast, state = { skipped: false }) => {
  const clock = makeClock(fast, state);
  await spinner("getting things ready", "all set. welcome in!", clock, fast);
  console.log();
  await clock.wait(500);
  for (const line of profile.intro) {
    await clock.type(line, chalk.white);
    await clock.wait(TIMING.lineGapMs);
  }
  console.log();
  await clock.wait(TIMING.afterIntroMs);
};

// dark text on light bars (yellow), white text on dark bars
const textOn = (hex) => {
  const n = parseInt(hex.slice(1), 16);
  const lum = (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255;
  return lum > 0.6 ? "#1e1e2e" : "#ffffff";
};

const GRADIENT = ["#ff6ec7", "#e865d8", "#c77dff", "#a88bff", "#7aa2ff", "#5bc0ff"];
const MUTED = "#9399b2";

const titleLines = (big) =>
  big
    ? figlet
        .textSync(profile.handle.toUpperCase(), { font: "ANSI Shadow" })
        .split("\n")
        .filter((l) => l.trim() !== "")
        .map((l, i) => chalk.hex(GRADIENT[i % GRADIENT.length]).bold(l))
    : [chalk.hex("#c77dff").bold(profile.handle.toUpperCase())];

// colored link bars, every bar is clickable
const linkBars = () => {
  const { links } = profile;
  const maxLabel = Math.max(...links.map((l) => l.label.length));
  const maxVal = Math.max(...links.map((l) => l.url.length));
  return links.map((l) => {
    const bar = chalk
      .bgHex(l.color)
      .hex(textOn(l.color))
      .bold(` ${l.label.padEnd(maxLabel)}  : ${l.url.padEnd(maxVal)} `);
    const href = l.href ?? (/^https?:\/\//.test(l.url) ? l.url : null);
    return href ? link(href, bar) : bar;
  });
};

const dots = () =>
  ["#45475a", "#bac2de", "#94e2d5", "#f5c2e7", "#89b4fa", "#f9e2af", "#a6e3a1", "#f38ba8"]
    .map((c) => chalk.hex(c)("●"))
    .join(" ");

// layout "side": cat on the left, left-aligned details on the right
const sideLines = (big) => {
  const { name, handle, role, college, year, batch, location, tagline, footer } = profile;
  const key = (k) => accent.bold(k.padEnd(10));
  const val = (v) => chalk.hex("#cdd6f4")(v);
  const first = name.split(" ")[0].toUpperCase();
  const rule = chalk.hex("#585b70")("─".repeat(first.length + handle.length + 1));
  return [
    ...titleLines(big),
    rule, // line above the handle (delete this line if you only want the one below)
    chalk.hex("#f5c2e7").bold(first) + chalk.hex("#89dceb").bold(`@${handle}`),
    rule, // line below the handle
    "",
    key("Role") + val(role),
    key("College") + val(college),
    key("Year") + val(`${year} · ${batch}`),
    key("Location") + val(location),
    "",
    ...linkBars(),
    "",
    dots(),
    "",
    chalk.italic.hex("#f5e0dc")(tagline),
    ...footer.map((l) => chalk.hex(MUTED)(l)),
  ];
};

// layout "stack": everything centered, used when the terminal is too narrow for the cat
const stackLines = (big) => {
  const { name, role, college, year, batch, location, tagline, footer } = profile;
  return [
    ...titleLines(big),
    "",
    chalk.whiteBright(name.toUpperCase()),
    chalk.hex("#c77dff").bold(role),
    chalk.hex(MUTED)(college),
    chalk.hex(MUTED)(`${year} · ${batch} · ${location}`),
    "",
    chalk.italic.hex("#cdd6f4")(tagline),
    "",
    ...linkBars(),
    "",
    ...footer.map((l) => chalk.italic.hex("#cdd6f4")(l)),
  ];
};

const isBlank = (ch) => ch === "\u2800" || ch === " ";
const speechLines = () => (Array.isArray(profile.speech) ? profile.speech : profile.speech ? [profile.speech] : []);

// Left column: the dot art with a braille speech bubble at its upper right, tail pointing at the head.
const buildLeftColumn = () => {
  const cat = chalk.hex("#f5e0dc");
  const bub = chalk.hex("#f5c2e7");
  const say = speechLines();
  const artWidth = catArt[0].length;
  if (!say.length) return catArt.map((r) => cat(r));

  const bCells = bubbleArt.map((r) => [...r]);
  const bCols = bCells[0].length;
  const bRows = bCells.length;
  const firstSolid = (cells) => cells.findIndex((c) => !isBlank(c));
  const lastSolid = (cells) => {
    for (let i = cells.length - 1; i >= 0; i--) if (!isBlank(cells[i])) return i;
    return -1;
  };

  // bubble starts at the top of the art; shift it right until it just touches the head, never overlapping it
  const r0 = 0;
  let L = 0;
  for (let r = 0; r < bRows; r++) {
    const fb = firstSolid(bCells[r]);
    if (fb < 0) continue;
    L = Math.max(L, lastSolid([...catArt[r0 + r]]) + 1 - fb);
  }
  const width = Math.max(artWidth, L + bCols);

  const grid = catArt.map((row) => {
    const cells = [...row].map((ch) => ({ ch, st: cat }));
    while (cells.length < width) cells.push({ ch: " ", st: (x) => x });
    return cells;
  });

  // draw only the bubble's dots, so blank cells never erase the art
  bCells.forEach((row, r) =>
    row.forEach((ch, c) => {
      if (!isBlank(ch)) grid[r0 + r][L + c] = { ch, st: bub };
    })
  );

  // text goes on the roomiest middle row of the oval, centered between its side walls
  const interior = (r) => {
    const cells = bCells[r];
    const left = firstSolid(cells);
    const right = lastSolid(cells);
    let i0 = left;
    while (i0 < cells.length && !isBlank(cells[i0])) i0++;
    let i1 = right;
    while (i1 >= 0 && !isBlank(cells[i1])) i1--;
    return i1 > i0 ? [i0, i1] : null;
  };
  let bestRow = 1;
  let bestWidth = 0;
  for (let r = 1; r < bRows - 2; r++) {
    const span = interior(r);
    if (span && span[1] - span[0] + 1 > bestWidth) {
      bestWidth = span[1] - span[0] + 1;
      bestRow = r;
    }
  }
  const startRow = bestRow - Math.floor((say.length - 1) / 2);
  say.forEach((line, i) => {
    const r = startRow + i;
    const span = interior(r);
    if (!span) return;
    const room = span[1] - span[0] + 1;
    const text = [...line].length > room - 2 ? [...line].slice(0, room - 3).join("") + "…" : line;
    const start = span[0] + Math.floor((room - [...text].length) / 2);
    [...text].forEach((ch, k) => {
      grid[r0 + r][L + start + k] = { ch, st: chalk.whiteBright.bold };
    });
  });

  return grid.map((cells) => cells.map(({ ch, st }) => st(ch)).join(""));
};

export const drawCard = async () => {
  const cols = process.stdout.columns || 120;
  const leftCol = buildLeftColumn();
  const artWidth = visibleLength(leftCol[0]);
  const gap = 4;
  const PAD_X = 3;
  const BOX_EXTRA = 2 + PAD_X * 2; // border + horizontal padding

  const big = cols >= 72;
  const side = sideLines(big);
  const sideWidth = Math.max(...side.map(visibleLength));
  const withCat = cols >= artWidth + gap + sideWidth + BOX_EXTRA;

  let body;
  if (withCat) {
    const total = Math.max(leftCol.length, side.length);
    const leftTop = Math.floor((total - leftCol.length) / 2);
    const textTop = Math.floor((total - side.length) / 2);
    body = Array.from({ length: total }, (_, i) => {
      const art = leftCol[i - leftTop] ?? " ".repeat(artWidth);
      return art + " ".repeat(gap) + (side[i - textTop] ?? "");
    }).join("\n");
  } else {
    body = stackLines(big).join("\n");
  }

  const bodyWidth = Math.max(...body.split("\n").map(visibleLength));
  const box = boxen(body, {
    width: bodyWidth + PAD_X * 2 + 2, // text + horizontal padding + border
    borderStyle: "round", // thin line
    borderColor: "#f5c2e7",
    padding: { top: 1, bottom: 1, left: PAD_X, right: PAD_X },
    margin: { top: 1, bottom: 0, left: 0, right: 0 },
    textAlignment: withCat ? "left" : "center",
    float: "center",
  });

  // the card is shown at once, no animation
  console.log(box);
  console.log(chalk.hex(MUTED)("\n  tip: cmd/ctrl + click the links above\n"));
};

const panel = (content, title) => {
  console.log(
    boxen(content, {
      title,
      titleAlignment: "left",
      borderColor: "magenta",
      borderStyle: "round",
      padding: 1,
      margin: { top: 1, bottom: 0, left: 1, right: 1 },
    })
  );
};

export const drawAbout = () => panel(profile.about.map((l) => `• ${l}`).join("\n"), "a little about me");

export const drawSkills = () => {
  const content = Object.entries(profile.skills)
    .map(([cat, items]) => `${accent.bold(cat)}\n${items.join("  ·  ")}`)
    .join("\n\n");
  panel(content, "things I work with");
};

export const drawProjects = () => {
  const content = profile.projects
    .map((p) => `${accent.bold(p.name)}  ${chalk.dim(p.tags)}\n${p.desc}`)
    .join("\n\n");
  panel(content, "some things I've built");
};

export const drawHighlights = () => panel(profile.highlights.map((l) => `• ${l}`).join("\n"), "a few highlights");

export const drawLinks = () => {
  const content = profile.links
    .map((l) => {
      const href = l.href ?? (/^https?:\/\//.test(l.url) ? l.url : null);
      const text = href ? link(href, l.url) : l.url;
      return `${accent.bold(l.label.padEnd(10))} ${text}`;
    })
    .join("\n");
  panel(content, "find me around");
};

export const drawTips = () => panel(profile.tips.map((t) => `${accent("•")} ${t}`).join("\n"), "tips");

export const drawWelcome = () => {
  console.log(`\n  ${chalk.greenBright("👾")} ${chalk.whiteBright.bold(profile.welcome)} ${chalk.dim(`- v${pkg.version}`)}`);
};