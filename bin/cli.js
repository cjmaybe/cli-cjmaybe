#!/usr/bin/env node
import chalk from "chalk";
import { profile } from "../src/profile.js";
import { openUrl } from "../src/system.js";
import { pressAnyKey, select } from "../src/input.js";
import {
  drawAbout, drawCard, drawHighlights, drawLinks, drawProjects, drawSkills, drawTips, drawWelcome, intro, makeSkipper
} from "../src/views.js";

const interactive = Boolean(process.stdin.isTTY && process.stdout.isTTY);
const fast = process.argv.includes("--fast") || process.argv.includes("-f") || !interactive;

const note = (message) => console.log(`\n${chalk.greenBright(message)}\n`);
const pause = () => pressAnyKey("press any key to head back");

const actions = {
  about: async () => { drawAbout(); await pause(); },
  skills: async () => { drawSkills(); await pause(); },
  projects: async () => { drawProjects(); await pause(); },
  highlights: async () => { drawHighlights(); await pause(); },
  links: async () => { drawLinks(); await pause(); },
  tips: async () => { drawTips(); await pause(); },
  github: () => { openUrl(profile.github); note("Opening GitHub. Have a look around!"); },
  linkedin: () => { openUrl(profile.linkedin); note("Taking you to LinkedIn."); },
  portfolio: () => { openUrl(profile.portfolio); note("Opening my portfolio site."); },
  resume: () => { openUrl(profile.resume); note("Opening my resume. Thanks for taking a look!"); },
  email: () => {
    openUrl(`mailto:${profile.email}?subject=${encodeURIComponent("Hey cj!")}`);
    note(`Your email app should open. You can also write to ${profile.email}`);
  },
};

const choices = [
  { name: "About me", value: "about", description: "a little context about who I am" },
  { name: "Projects", value: "projects", description: "things I've made and ideas I'm working on" },
  { name: "Skills", value: "skills", description: "tools and tech I enjoy using" },
  { name: "Highlights", value: "highlights", description: "a few things I've been part of" },
  { name: "Find me online", value: "links", description: "my links, all in one place" },
  { name: "GitHub", value: "github", description: "take a look at the code" },
  { name: "LinkedIn", value: "linkedin", description: "let's connect" },
  { name: "Portfolio website", value: "portfolio", description: "the full version, in a browser" },
  { name: "Resume", value: "resume", description: "for the more formal stuff" },
  { name: "Say hello", value: "email", description: "send me a message" },
  { name: "Tips", value: "tips", description: "shortcuts and little tricks" },
  { name: "Exit", value: "exit", description: "that's all for now. see you!" },
];

const main = async () => {
  if (interactive) console.clear();

  const skipper = interactive && !fast ? makeSkipper() : { state: { skipped: false }, stop() {} };
  await intro(fast, skipper.state);
  if (interactive) console.clear();
  drawWelcome();
  await drawCard();
  skipper.stop();

  if (!interactive) {
    console.log(chalk.dim("Run this in a terminal to explore the menu: npx cjmaybe"));
    return;
  }

  console.log(chalk.dim("  and here's the actual portfolio. ↑ ↓ to move, enter to open.\n"));

  while (true) {
    const answer = await select({ message: "What would you like to see?", choices });
    if (answer === "exit") {
      note("Thanks for visiting my cli portfolio. Have a nice Day!");
      return;
    }
    await actions[answer]();
  }
};

process.on("SIGINT", () => {
  process.stdout.write("\x1B[?25h\n");
  process.exit(0);
});

main().catch((error) => {
  process.stdout.write("\x1B[?25h");
  console.error(chalk.red("Something went wrong:"), error);
  process.exit(1);
});
