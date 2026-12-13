# Wicked Trivia Study Lab

A mobile-first rewatch notebook, question bank, and practice app for Wicked (2024), Part One. The event starts December 15, 2026 at 7:30 p.m. Central.

## Run locally

Use Node.js 22.12 or newer.

```sh
npm ci
npm test
npm run build
npm run preview
```

The site uses the repository’s case-sensitive path, `/Wicked-trivia/`. To iterate locally, use `npm run dev`.

## GitHub Pages

Set **Settings → Pages → Build and deployment → Source** to **GitHub Actions**, then run **Deploy to GitHub Pages** from the Actions tab if the first push did not deploy automatically. The workflow builds on pushes to `main`. The expected published URL is https://stephanielanik.github.io/Wicked-trivia/.

## Study and backups

Use the rewatch checklist in film order. Scene notes save as you type. Save an observation to record its timestamp, potential question, answer and verification note. Clearing browser data can erase progress. Use **Export** to copy or download Markdown for ChatGPT and download a versioned JSON backup. Restore previews the incoming backup counts and asks before replacing local data. Each browser and site origin has separate storage.

For question imports, download the template from **Question bank**. Import a JSON array or an object with a `questions` array. Each question needs a prompt, answer, explanation, category, difficulty, source field (which can be blank for unverified entries), and boolean `verified`. `id` and `distractors` are optional. Multiple choice requires at least one supplied distractor. Duplicate IDs and normalized prompts are skipped. Use only Wicked (2024) material and verify facts against the cited source.

The production build caches its app files after a successful initial online visit. On iPhone, Safari’s **Share → Add to Home Screen** installs it. Open it online and make sure your study data is present before going offline.
