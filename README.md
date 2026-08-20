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
- **Add Task Popup** — a minimalist "ADD TASK" dialog to create **single-time** or **recurring** tasks.
- **Schedule Ahead (Tomorrow)** — pick **TODAY** or **TOMORROW** when adding. Single tasks land on the chosen day; recurring tasks start appearing from that day onward. One day ahead max.
- **Recurring Tasks** — auto-scheduled on matching days: `DAILY`, `WEEKLY` (pick weekdays), or `MONTHLY` (pick day-of-month). Each day's instance is ticked off independently; completing it logs that day. Badges show the schedule (e.g. `M W F`).
- **Todo List** — tasks for today with timestamps; tick them off when finished to log them into the grid.
- **Timestamps** — every task records when it was added and when it was completed (shown as `ADD 14:02` / `DONE 14:15`).
- **Success Rate** — per-day and overall percentage of tasks completed out of all tasks added.
- **Daily Modal** — click any day to inspect its tasks (read-only) or edit today's list.
- **Problem of the Day** — fetches the real LeetCode Daily Challenge and shows its title + difficulty (`EASY` / `MEDIUM` / `HARD`). The day's problem is auto-added to your task list as a permanent **POTD** task (no delete option); completing it flips the banner to **SOLVED ✓**. Source: `alfa-leetcode-api.onrender.com/daily` (public API, CORS-open).
- **Streak Tracker** — dot-matrix widgets for current streak, longest streak, active days, and overall success rate.
- **Read-Only Past** — you can only add/complete/delete tasks on today's date. Past days are locked.

## Tech Stack

- **Frontend:** React 18 + Vite + Tailwind CSS 3
- **Fonts:** VT323 (dot-matrix) + Inter (body) via Google Fonts
- **Storage:** browser `localStorage` under keys `nothing_productivity.logs.v1` (days) and `nothing_productivity.recurring.v1` (recurring definitions)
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
    │   ├── tasks.js         # recurring scheduling + derived per-day task list
    │   ├── streaks.js       # current/longest streak + totals
    │   └── uid.js           # id generator
    └── components/
        ├── ui.jsx           # PixelButton, Panel, Tag atoms
        ├── Heatmap.jsx      # year grid
        ├── StatsBar.jsx     # streak + success-rate widgets
        ├── TodoPanel.jsx    # task list + timestamps + success rate
        ├── DailyProblem.jsx # LeetCode daily challenge difficulty
        ├── AddTaskModal.jsx # single/recurring task creation popup
        └── DailyModal.jsx   # per-day view (editable today, read-only past)
```

## Data Shape

Two keys in `localStorage`: per-day entries, plus the global recurring task definitions.

Per-day entries, keyed by ISO date. `todos` holds single-time tasks; `recurring` maps a recurring task id to the timestamp it was completed that day:

```json
{
  "2026-08-20": {
    "todos": [
      { "id": "s1", "text": "run 5k", "done": false, "addedAt": "2026-08-20T14:30:05", "completedAt": null, "kind": "single" }
    ],
    "recurring": { "r1": "2026-08-20T11:02:15" }
  }
}
```

Recurring definitions:

```json
[
  {
    "id": "r1",
    "text": "meditate",
    "frequency": "weekly",
    "weekdays": [1, 3, 5],
    "dayOfMonth": 1,
    "startDate": "2026-08-20",
    "createdAt": "2026-08-01T08:00:00"
  }
]
```

The visible task list for any day is derived: single-time todos plus an instance for every recurring definition scheduled that day (respecting `startDate`, when set). Legacy data saved as `{ activities: [...] }` is migrated automatically to completed todos on load.

## Design System

- Colors: `#000000` background, `#FFFFFF` text, `#EA1514` accent
- Sharp corners (`border-radius: 0`) everywhere
- Dotted borders (`1px dotted`) and solid offset shadows — no blur or gradients
- Headers/numbers in VT323 dot-matrix; body in Inter

## Roadmap / Ideas

- CSV export of all logs
- Undo/redo in the daily task list
- Task categories/tags