# ✍️ The Daily Draft — Blog Application v2

A feature-rich blog web app. Built by Franc Kaja.

## Features

- ✏️ **Create** posts with title, author, content, category, and cover photo
- 📸 **Image Uploads** — drag & drop or click to add cover photos
- 💬 **Comments** — readers can leave and delete comments on any post
- 🏷️ **Categories** — Traveling, Places, Architecture, Daily Hobbies, Movies, Books
- 📱 **Responsive** — works on desktop and mobile
- 🎨 **Polished Design** — editorial aesthetic with animations

## Quick Start

```bash
npm install
npm start
```

Open **http://localhost:3000** in your browser.

## Project Structure

```
blog-app/
├── server.js                # Express server & routes
├── package.json             # Dependencies
├── public/
│   ├── css/style.css        # All styling
│   ├── js/main.js           # Client-side JS
│   └── uploads/             # Uploaded images (auto-created)
└── views/
    ├── partials/
    │   ├── header.ejs       # Header + category bar
    │   └── footer.ejs       # Footer
    ├── home.ejs             # Home page (post grid)
    ├── create.ejs           # New post form
    ├── edit.ejs             # Edit post form
    ├── post.ejs             # Single post + comments
    └── 404.ejs              # Error page
```
