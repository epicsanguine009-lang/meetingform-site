# meetingform.site

Structured meeting intake forms, shareable booking pages, request approval inbox, and a Manifest V3 Chrome extension companion.

## Live Preview
- **GitHub Pages:** https://epicsanguine009-lang.github.io/meetingform-site/

## Features
- **Forms Dashboard:** Manage multiple meeting forms, toggle active/paused status, and copy shareable booking links.
- **Split-Screen Form Builder:** Customize titles, slugs, host details, durations, location types, accent colors, available days, selectable time slots, and custom intake questions with a live preview.
- **Public Shareable Booking Pages:** Date & time selection, confirmed-slot conflict prevention, timezone detection, and instant `.ics` calendar invite downloads.
- **Requests Inbox:** Filter incoming requests by status or form, search attendees, approve/decline/reopen slots, add host notes, copy meeting briefs, and download `.ics` invites.
- **Chrome Extension Companion (`chrome-extension/`):** Manifest V3 side panel extension for copying booking links, creating quick forms, and managing incoming requests from any browser tab.

## Local Development
```bash
npm install
npm run build
npm start
```
The Express server listens on `PORT` (default `8080`). On static hosts such as GitHub Pages, the app automatically falls back to browser storage and client-side `.ics` generation.
