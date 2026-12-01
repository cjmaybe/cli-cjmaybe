<div align="center">

# 👾 NPX cjmaybe

**My portfolio, but it lives in your terminal.**

No installation. No sign-up. Just run it.

<br />

![CJ CLI Portfolio Demo](./demo/demo.png)

</div>

---

## Overview

A Node.js CLI portfolio published as an npm package and launched directly with `npx`. Instead of opening a traditional website, it brings my portfolio straight into the terminal.

It has an interactive, terminal-native interface with my introduction, projects, technical skills, highlights, social profiles and contact details, all wrapped in a retro-inspired TUI design.

The experience combines braille dot art, ASCII lettering, colorful styling, keyboard navigation and clickable links, so exploring my work feels a little different from the usual portfolio.

## Usage

Run this in any terminal that has Node.js 18 or newer:

```bash
npx cjmaybe
```

Skip the typing intro and jump straight to the card:

```bash
npx cjmaybe --fast
```

> Tip: if you ever see an old version, run `npx cjmaybe@latest`.

## What you will see

1. **A short typed intro.** Press any key to skip it.
2. **A welcome line** with the package version, like `👾 Welcome to cj's CLI Portfolio - v1.2.3`.
3. **The portfolio card.** Braille dot art of the character with a speech bubble on the left, and a big `CJMAYBE` title, my details and colored link bars on the right.
4. **An interactive menu** to explore the rest.

### Menu

| Item | What it does |
| --- | --- |
| About me | A little context about who I am |
| Projects | Things I have built and ideas I am working on |
| Skills | Languages, web and backend, databases, tools |
| Highlights | Hackathons, paper presentation, certificates |
| Find me online | All my links in one place |
| GitHub / LinkedIn | Opens the profile in your browser |
| Portfolio website | The full version at [maybecj.web.app](https://maybecj.web.app) |
| Resume | Opens my resume |
| Say hello | Opens your mail app with a message to me |
| Tips | Shortcuts and little tricks |
| Exit | Closes the portfolio |

### Controls

| Key | Action |
| --- | --- |
| `↑` `↓` or `j` `k` | Move through the menu |
| `Enter` | Select |
| Any key | Skip the intro / go back from a page |
| `Ctrl` + `C` | Exit any time |
| `Ctrl` / `Cmd` + click | Open a link from the card |

## Features

- **Zero install.** Works with `npx`, nothing to set up.
- **Retro TUI look.** Gradient ASCII title, braille dot art and a braille speech bubble.
- **Clickable links.** Links use terminal hyperlinks, so Ctrl/Cmd + click works in Windows Terminal, iTerm2, VS Code and similar terminals.
- **Responsive.** Wide terminals get the full card with art. Narrower ones get a clean centered layout.
- **Pipe friendly.** When the output is not an interactive terminal, it prints the card and exits without the menu.
- **Easy to customize.** All content lives in one file.

## Terminal requirements

- Node.js **18 or newer**
- A terminal at least **120 columns** wide to see the full card with the dot art
- A font with braille and box-drawing characters (most modern terminal fonts have them)

## Run it locally

```bash
git clone <your-repo-url>
cd cli-cjmaybe
npm install
npm start          # full experience
npm run fast       # skip the intro
```

## Make it your own

Everything you see is plain data and a few small files:

| File | What to change |
| --- | --- |
| `src/profile.js` | Name, role, links, intro, about, skills, projects, highlights, tips, footer, speech bubble text |
| `src/cat.js` | The braille dot art on the left (any braille art works) |
| `src/bubble.js` | The shape of the speech bubble |
| `src/views.js` | Layout, colors and the typing speed (`TIMING` at the top) |
| `bin/cli.js` | Menu items and what each one does |
| `package.json` | Package name, version, description |

## Project structure

```text
cli-cjmaybe/
├── bin/
│   └── cli.js          # entry point and menu
├── src/
│   ├── profile.js      # all your content
│   ├── views.js        # welcome line, card, panels, intro
│   ├── input.js        # arrow-key menu and key handling
│   ├── system.js       # opens links and mail
│   ├── cat.js          # braille dot art
│   └── bubble.js       # braille speech bubble
├── demo/
│   └── demo.png
├── package.json
└── README.md
```

## Built with

- [Node.js](https://nodejs.org), plain ES modules
- [chalk](https://github.com/chalk/chalk) for colors
- [boxen](https://github.com/sindresorhus/boxen) for the bordered card
- [figlet](https://github.com/patorjk/figlet.js) for the ASCII title

## Publish your own

```bash
npm login
npm pack --dry-run               # check what will be published
npm publish --access public
```

npm needs two-factor authentication set to "Authorization and publishing" (or a granular access token that can bypass 2FA). Bump `version` in `package.json` before every new publish.

## Inspiration

This project was inspired by the creativity of terminal-based portfolios built by other developers:

- [npx-ritik](https://github.com/itzzritik/npx-ritik) by [@itzzritik](https://github.com/itzzritik)
- [cmd-abhijith](https://github.com/Abhxjith/cmd-abhijith) by [@Abhxjith](https://github.com/Abhxjith)

Their work motivated me to explore presenting a personal portfolio directly inside the terminal.

## Credits

Special thanks to the developers behind the projects above for sharing their work and inspiring the CLI portfolio concept.

This project is independently customized with my own branding, profile information, design choices and implementation.

## Connect

| | |
| --- | --- |
| GitHub | [github.com/cjmaybe](https://github.com/cjmaybe) |
| LinkedIn | [linkedin.com/in/cjmaybe](https://linkedin.com/in/cjmaybe) |
| Portfolio | [maybecj.web.app](https://maybecj.web.app) |
| Email | [cjmaybe0@gmail.com](mailto:cjmaybe0@gmail.com) |
| CLI | `npx cjmaybe` |

## License

MIT. Feel free to learn from it, and please keep the credits above if you build on it.

---

<div align="center">

Hello World ❤️ made by cj

<br />

</div>
