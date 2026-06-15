# Personal Task App

A fast, local-first task app for personal planning. It runs as a static site, stores tasks in your browser, and is ready for GitHub Pages.

## Features

- Add tasks with notes, due dates, and priority
- Filter by today, upcoming, completed, or overdue
- Search across titles and notes
- Edit, complete, delete, and clear done tasks
- LocalStorage persistence
- JSON export and import for backups
- Keyboard-friendly form flow

## Run Locally

```bash
npm run serve
```

Open `http://localhost:4173`.

## Test

```bash
npm test
```

## Publish On GitHub Pages

1. Create a new GitHub repository.
2. Push this folder to the repository.
3. In GitHub, go to Settings -> Pages.
4. Set source to the `main` branch and `/root`.

The app is static, so no build step is required.
