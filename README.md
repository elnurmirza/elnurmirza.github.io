# Elnur Mirzali | Personal Portfolio

A personal portfolio website where the portfolio is also a small game. You can read about me, watch my team projects, and earn XP while you explore.

**Live site:** https://elnurmirza.github.io
**Repository:** https://github.com/elnurmirza/elnurmirza.github.io
**Course:** SITE 1101, Principles of Information Systems (ADA University), Project 4

## What is on the site

| Page | What you will find |
|---|---|
| **Home** | Short introduction and a profile photo (try poking it) |
| **About** | Education, honors and awards, camps, extracurriculars, all on animated timelines |
| **Projects** | Three team projects, each with a video preview and a playable mini-game |
| **Resume Game** | My resume as a football game: beat defenders, pass to teammates, unlock milestones, score and watch the "Siuu" celebration |

## The game layer

Everything below runs in the browser, with no server and no libraries.

- **Quests and XP.** The badge in the header shows your level. Click it to see the quest list: visit every page, scroll to the bottom, switch the theme, finish the mini-games, and find one hidden secret. Progress is saved in your browser (`localStorage`).
- **Project 1, Logic Gates:** flip switches A and B and light up the AND, OR and NOT gates to clear four levels.
- **Project 2, Hour of AI:** queue arrow commands to guide a robot through three mazes. It is a tiny "Hour of Code" lesson: an algorithm is a list of steps.
- **Resume Game:** a football game where my resume unlocks line by line. Tackle every defender, pass to teammates, and every move reveals the next milestone (schools, olympiads, camps) in the blurred resume list below the pitch. At the end, aim and shoot past the goalkeeper to score and trigger the "Siuu" celebration. Controls: `T` tackle, `P` pass, `F` shoot (or `Space` for tackle and shoot), or the on-screen buttons. Most sound effects are synthesized in the browser (Web Audio), the "Siuu" is a recorded clip, and everything can be muted. A "Skip the game" link reveals the whole resume at once.
- **Project 3, Robotics:** tune the turn strength of a line-following robot. Too weak and it leaves the curves, too strong and it wobbles, just like on the real EV3.

## Other features

- Light and dark theme with a sun/moon button. The site always opens in light mode and remembers if you switch to dark
- Graph-paper background with floating math, physics and code symbols that move as you scroll
- Cursor effects (glow, trail, click ripple) and 3D tilt on the profile photo, desktop only
- Responsive layout for phones, tablets and desktops
- Respects `prefers-reduced-motion`: animations are turned off for people who ask for less movement

## Project structure

```
.
├── index.html            Home page
├── about.html            About page
├── projects.html         Projects page and the three mini-games
├── resume-game.html      Resume Game (football game, drawn on a canvas)
├── css/
│   └── style.css         All styles: theme variables, layout, animations
├── js/
│   └── main.js           Theme toggle, background, quests/XP, mini-games
├── assets/
│   ├── images/           Profile photo and placeholder
│   └── audio/            The "Siuu" clip
└── README.md
```

Each page is plain HTML. Styles live in one stylesheet and all behavior lives in one script, split into small self-contained blocks (theme, background, each game, quests).

## Run it locally

You only need a browser. For the best result, serve the folder instead of double-clicking the HTML files:

1. **VS Code:** install the *Live Server* extension, right-click `index.html`, choose *Open with Live Server*.
2. **Or with Python:** run `python3 -m http.server 8000` in this folder and open http://localhost:8000.

## Deploy on GitHub Pages

1. Push this folder to a repository named `YOUR_USERNAME.github.io`.
2. Open *Settings > Pages*, choose the `main` branch and the root folder, and save.
3. After a minute, the site is live at `https://YOUR_USERNAME.github.io`.

## Make it yours

- **Text and photos:** edit the HTML files. Put images in `assets/images/`.
- **New project:** copy one `<article class="project featured">` block in `projects.html` and change the title, text, YouTube ID and video thumbnail.
- **New quest:** add an entry to the `quests` list in `js/main.js`, then call `Quest.award("your-id")` when the player does something.
- **Colors:** change the variables at the top of `css/style.css` (`--accent`, `--ink`, `--paper`).

## Built with

HTML, CSS and vanilla JavaScript. Fonts: Inter (Google Fonts). Developed with the help of an AI coding assistant as part of the course assignment, and the full chat history is submitted with the project.

## Contact

[LinkedIn](https://www.linkedin.com/in/elnurmirzali/) | [GitHub](https://github.com/elnurmirza)
