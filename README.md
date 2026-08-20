# NOTHING // PRODUCTIVITY

A single-user, local-only productivity tracker with a strict "Nothing OS" aesthetic — deep black, monochrome, and a single red accent. Built with React, Tailwind CSS, and zero backend: all data lives in your browser's `localStorage`.

## Features

- **Year Grid** — a GitHub-contribution-style heatmap covering the last 365 days. Intensity scales with how many tasks you **completed** that day.
- **Dynamic Intensity** — cell color scales with completed tasks per day:
  | Level | Count | Color |
  | ----- | ----- | ----- |
  | 0     | 0     | `#000000` (empty) |
  | 1     | 1     | `#1C1C1C` (dark grey) |
  | 2     | 2     | `#4A4A4A` (mid grey) |
  | 3     | 3     | `#A6A6A6` (light grey) |
  | 4     | 4+    | `#EA1514` (solid red) |
- **Todo List** — add tasks for today with a timestamp; tick them off when finished to log them into the grid.
- **Timestamps** — every task records when it was added and when it was completed (shown as `ADD 14:02` / `DONE 14:15`).
- **Success Rate** — per-day and overall percentage of tasks completed out of all tasks added.
- **Daily Modal** — click any day to inspect its tasks (read-only) or edit today's list.
- **Streak Tracker** — dot-matrix widgets for current streak, longest streak, active days, and overall success rate.
- **Read-Only Past** — you can only add/complete/delete tasks on today's date. Past days are locked.

## Tech Stack

- **Frontend:** React 18 + Vite + Tailwind CSS 3
- **Fonts:** VT323 (dot-matrix) + Inter (body) via Google Fonts
- **Storage:** browser `localStorage` under key `nothing_productivity.logs.v1`
- **No backend, no MongoDB** — single-user local tool

## Getting Started

Requires [Node.js](https://nodejs.org) 18+.

```bash
npm install
npm run dev
```

Open `http://localhost:5173`.

### Build for production

```bash
npm run build
npm run preview
```

## Project Structure

```
├── index.html
├── vite.config.js
├── tailwind.config.js
├── postcss.config.js
└── src/
    ├── main.jsx
    ├── App.jsx
    ├── index.css            # design system + Nothing OS tokens
    ├── lib/
    │   ├── dates.js         # ISO date/timestamp helpers + year grid builder
    │   ├── storage.js       # localStorage load/save/sanitize + old-format migration
    │   └── streaks.js       # current/longest streak + totals
    └── components/
        ├── ui.jsx           # PixelButton, Panel, Tag atoms
        ├── Heatmap.jsx      # year grid
        ├── StatsBar.jsx     # streak + success-rate widgets
        ├── TodoPanel.jsx    # add/toggle/delete tasks + timestamps + success rate
        └── DailyModal.jsx   # per-day view (editable today, read-only past)
```

## Data Shape

Stored as a JSON object in `localStorage`, keyed by ISO date. Each day holds an array of timestamped todos:

```json
{
  "2026-08-20": {
    "todos": [
      { "text": "shipped feature", "done": true,  "addedAt": "2026-08-20T09:12:40", "completedAt": "2026-08-20T11:02:15" },
      { "text": "run 5k",          "done": false, "addedAt": "2026-08-20T14:30:05", "completedAt": null }
    ]
  }
}
```

Legacy data saved as `{ activities: [...] }` is migrated automatically to completed todos on load.

## Design System

- Colors: `#000000` background, `#FFFFFF` text, `#EA1514` accent
- Sharp corners (`border-radius: 0`) everywhere
- Dotted borders (`1px dotted`) and solid offset shadows — no blur or gradients
- Headers/numbers in VT323 dot-matrix; body in Inter

## Roadmap / Ideas

- CSV export of all logs
- Undo/redo in the daily task list
- Task categories/tags