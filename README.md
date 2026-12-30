# K Yogananda Reddy — Personal Portfolio

[![GitHub](https://img.shields.io/badge/GitHub-yogananda151-181717?style=flat&logo=github)](https://github.com/yogananda151)
[![LeetCode](https://img.shields.io/badge/LeetCode-yogananda151-FFA116?style=flat&logo=leetcode)](https://leetcode.com/u/yogananda151/)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-Yogananda--Reddy-0A66C2?style=flat&logo=linkedin)](https://www.linkedin.com/in/yogananda-reddy-katterapalle-460962343)
[![Live Site](https://img.shields.io/badge/Live-Portfolio-8B5CF6?style=flat)](https://yogananda151.github.io/Yoga_Portfolio/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

> A modern, interactive, and high-performance 3D developer portfolio showcasing work in **Computer Science, Artificial Intelligence, Generative AI, LLMs, RAG, Multi-Agent Systems, and Full-Stack Engineering**.

**Live Portfolio:** [https://yogananda151.github.io/Yoga_Portfolio/](https://yogananda151.github.io/Yoga_Portfolio/)

---

## Features & Highlights

- **3D Interactive Visuals**:
  - Neural network background powered by **Vanta.js** & **Three.js**.
  - Interactive 3D DNA Double Helix canvas with custom particle shaders.
  - Floating 3D CSS isometric cubes with multi-layer depth.
  - Custom cursor glow and trailing particles.

- **Interactive Showcase**:
  - **Portfolio AI Copilot**: Floating client-side Q&A assistant answering questions over projects, skills, education, LeetCode stats, and contact links with one-click navigation chips.
  - **Projects & Interactive Sandbox Modals**: Filterable cards (**Resume Projects (3)** / **All Featured Work (6)**), clickable skill-to-project cross-filtering, shareable deep-links (`#project=<id>`), and architecture modals featuring live interactive sandboxes (4-agent pipeline simulator + MCQ check, Smart EVM 3-step biometric/VVPAT flow, Spectral Imputation HTML5 Canvas reconstruction curve, EvalScribe CER ablation, Placement Hub search, and Robotics PWM sliders).
  - **Command Palette (`Ctrl+K`) & Developer Terminal (`>_`)**: Spotlight search across sections, projects, and actions plus an interactive CLI (`whoami`, `projects`, `open <name>`, `skills`, `leetcode`, `resume`, `theme`).
  - **Skills & Tech Stack**: Clickable categorized skill cards with project-proof context that jump to and highlight matching projects.
  - **Interest Areas**: Custom animated SVG vector badges with micro-interactions and glowing states.
  - **LeetCode & GitHub Live Activity**: Auto-synced LeetCode & GitHub stats via GitHub Actions (`leetcode-stats.json` — solved count, Easy/Medium/Hard breakdown, contest rating, and latest accepted problems; `github-stats.json` — public repository count, stars, followers, 6 latest non-fork repos, and recent public activity events).
  - **UX & Theme Controls**: 8 neon theme presets (`Neon Purple`, `Cyber Cyan`, `Emerald AI`, `Solar Amber`, `Crimson Rose`, `Arctic Ice`, `Aurora Teal`, `Clean Focus`), top scroll progress bar, Back-to-Top button, `Yoga_resume.pdf` links, and prefilled email + Copy Message/Email fallbacks (with optional `WEB3FORMS_ACCESS_KEY` support).

---

## Built With

- **HTML5** & **Semantic Web Standards**
- **Modern Vanilla CSS3** (Custom Design Tokens, Glassmorphism, CSS Grid & Flexbox, Keyframe Animations, `prefers-reduced-motion`)
- **Vanilla JavaScript (ES6+)** (`IntersectionObserver`, `requestAnimationFrame`, GitHub REST API telemetry)
- **Three.js** (r128) & **Vanta.js** (Neural Net 3D background)
- **HTML5 Canvas API** for custom particles and 3D neural orb / torus rendering

---

## Repository Structure

```
Yoga_Portfolio/
├── .github/workflows/
│   └── update-stats.yml      # Unified GitHub Action (every 6h + manual dispatch)
├── scripts/
│   ├── update-leetcode.mjs   # Zero-dependency public LeetCode GraphQL sync script
│   └── update-github.mjs     # Zero-dependency GitHub stats & recent activity sync
├── leetcode-stats.json       # Auto-synced LeetCode stats & recent submissions
├── github-stats.json         # Auto-synced GitHub stats, top repos & recent activity
├── index.html                # Main HTML structure with semantic sections and SVG vector designs
├── style.css                 # Complete styling, animations, responsive design system
├── script.js                 # 3D animations, particles, interactive sandboxes, live stats
├── profile.jpg               # Profile photograph
├── Yoga_resume.pdf           # Downloadable curriculum vitae / resume
└── README.md                 # Project documentation
```

---

## Auto-Updating LeetCode & GitHub Stats

The unified workflow at `.github/workflows/update-stats.yml` automatically runs `node scripts/update-leetcode.mjs` and `node scripts/update-github.mjs` every 6 hours (or manually via **GitHub Actions → Update LeetCode & GitHub Stats → Run workflow**). It fetches public stats and recent activity for `yogananda151` with no external secrets required (using only GitHub's built-in `GITHUB_TOKEN` in Actions) and commits `leetcode-stats.json` / `github-stats.json` only when values change.

---

## Getting Started

To run this portfolio locally on your machine:

1. **Clone the repository:**
   ```bash
   git clone https://github.com/yogananda151/Yoga_Portfolio.git
   cd Yoga_Portfolio
   ```

2. **Open `index.html` in your browser:**
   - Double click `index.html` or open via terminal:
     ```bash
     # Using Python HTTP server
     python -m http.server 8080
     ```
   - Visit `http://localhost:8080` in your web browser.

---

## Deploy to GitHub Pages

To make your portfolio live on GitHub Pages:
1. Go to your repository on GitHub: [https://github.com/yogananda151/Yoga_Portfolio](https://github.com/yogananda151/Yoga_Portfolio)
2. Click **Settings** > **Pages** (in the left sidebar).
3. Under **Build and deployment** > **Branch**, select `main` (or `master`) and folder `/ (root)`.
4. Click **Save**. Within 1–2 minutes, your portfolio will be live at:
   `https://yogananda151.github.io/Yoga_Portfolio/`

---

## Contact & Connect

- **Name**: K Yogananda Reddy
- **Email**: [yogananda1585@gmail.com](mailto:yogananda1585@gmail.com)
- **LinkedIn**: [Yogananda-Reddy](https://www.linkedin.com/in/yogananda-reddy-katterapalle-460962343)
- **GitHub**: [@yogananda151](https://github.com/yogananda151)
- **LeetCode**: [@yogananda151](https://leetcode.com/u/yogananda151/)
- **Location**: Kadapa, Andhra Pradesh, India
