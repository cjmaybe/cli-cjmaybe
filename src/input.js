import readline from "node:readline";
import chalk from "chalk";

const { stdin, stdout } = process;

const showCursor = () => stdout.write("\x1B[?25h");
const hideCursor = () => stdout.write("\x1B[?25l");

const startKeys = (handler) => {
  readline.emitKeypressEvents(stdin);
  stdin.setRawMode(true);
  stdin.resume();
  stdin.on("keypress", handler);
};

const stopKeys = (handler) => {
  stdin.removeListener("keypress", handler);
  stdin.setRawMode(false);
  stdin.pause();
};

export const select = ({ message, choices }) =>
  new Promise((resolve) => {
    let idx = 0;
    let first = true;
    const rows = choices.length + 1; // rows to move up when redrawing

    const render = () => {
      if (!first) {
        readline.moveCursor(stdout, 0, -rows);
        readline.cursorTo(stdout, 0);
        readline.clearScreenDown(stdout);
      }
      first = false;
      const list = choices
        .map((c, i) => (i === idx ? `${chalk.magentaBright("❯")} ${chalk.magentaBright.bold(c.name)}` : `  ${chalk.white(c.name)}`))
        .join("\n");
      const desc = chalk.dim(`  ${choices[idx].description || ""}`);
      stdout.write(`${chalk.green("?")} ${chalk.bold(message)}\n${list}\n${desc}`);
    };

    const finish = (value) => {
      readline.moveCursor(stdout, 0, -rows);
      readline.cursorTo(stdout, 0);
      readline.clearScreenDown(stdout);
      stdout.write(`${chalk.green("👾")} ${chalk.bold(message)} ${chalk.gray("·")} ${choices[idx].name}\n`);
      stopKeys(handle);
      showCursor();
      resolve(value);
    };

    const handle = (_, key) => {
      if (!key) return;
      if (key.ctrl && key.name === "c") {
        stopKeys(handle);
        showCursor();
        process.exit(0);
      } else if (key.name === "up" || key.name === "k") {
        idx = (idx - 1 + choices.length) % choices.length;
        render();
      } else if (key.name === "down" || key.name === "j") {
        idx = (idx + 1) % choices.length;
        render();
      } else if (key.name === "return") {
        finish(choices[idx].value);
      }
    };

    hideCursor();
    startKeys(handle);
    render();
  });

export const pressAnyKey = (text = "press any key to go back") =>
  new Promise((resolve) => {
    stdout.write(`\n${chalk.dim(text)}`);
    const handle = (_, key) => {
      if (key && key.ctrl && key.name === "c") {
        stopKeys(handle);
        process.exit(0);
      }
      stopKeys(handle);
      stdout.write("\n");
      resolve();
    };
    startKeys(handle);
  });
