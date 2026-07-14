
# Learning Portal - Video Hub with Screenshot Guard & Bookmarks

A full-stack MERN stack application featuring React (Vite), Tailwind CSS v4, Express, Node.js, and MongoDB. The system includes account registration, secure JWT token-based media streaming, interactive video bookmarks syncing, and layered browser-based screenshot/recording deterrence.

---

## Tech Stack

- **Frontend**: React (Vite) + React Router v6
- **Styling**: Tailwind CSS v4 (native `@tailwindcss/vite` configuration) + custom CSS animations/glassmorphism
- **Icons**: Lucide React
- **API Client**: Axios (configured with token interceptor and auto-logout on token expiration)
- **Backend**: Node.js + Express
- **Database**: MongoDB (Mongoose models)
- **Database Fallback**: In-memory server via `mongodb-memory-server` if no local instance is running
- **Authentication**: JWT Stateless tokens + password hashing using `bcryptjs`

---

## High-Level Architecture

```
┌───────────────────────────────┐              REST / JWT             ┌────────────────────────────────┐
│        React Frontend         │ ──────────────────────────────────▶ │          Express API           │
│  - VideoPlayer                │ ◀────────────────────────────────── │  - /api/auth                   │
│  - BookmarkList (Seek-Click)  │                                     │  - /api/videos                 │
│  - ScreenshotGuard            │                                     │  - /api/bookmarks              │
└───────────────────────────────┘                                     └────────────────────────────────┘
                                                                                      │
                                                                                      ▼
                                                                      ┌────────────────────────────────┐
                                                                      │            MongoDB             │
                                                                      │   users / videos / bookmarks   │
                                                                      └────────────────────────────────┘
```

---

## Quick Start (Run Locally)

The portal connects automatically to an in-memory database if `MONGODB_URI` is omitted from the environment. This lets you run the project immediately with zero local database configuration.

### 1. Start the Backend Express Server
```bash
cd backend
npm install
npm run dev
```
*The database will auto-seed with three lectures and two accounts:*
- **Student**: `student@example.com` / `password123`
- **Admin**: `admin@example.com` / `password123`

### 2. Start the React Frontend Dev Server
```bash
cd frontend
npm install
npm run dev
```
Open `http://localhost:3000` in your web browser.

---

## Screenshot Protection — Implemented Layers & Known Limitations

No web-based application running inside a standard browser sandbox can completely block OS-level screenshotting mechanisms (such as Print Screen key bindings, Snipping Tools, external video recorders, or mobile device buttons). Hardware-level DRM (like Widevine) requires native application compilation or DRM-compliant video decoders.

To raise the friction for casual capture and provide accountability, this portal implements a **layered defense strategy**:

### 1. Implemented Protection Layers

| Layer | Implementation Approach | Objective / Friction Level |
|---|---|---|
| **Right-Click Block** | Mouse `contextmenu` events are intercepted and cancelled on the portal. | Stops casual users from right-clicking the video element to "Save Video As". |
| **Shortcut Keys Block** | Keydown listeners intercept `F12`, `Ctrl+Shift+I/J/C` (inspector panel), `Ctrl+S` (save page), `Ctrl+P` (print page), and `Ctrl+U` (view-source). | Blocks access to default browser tools or printable views. |
| **Tab/Window Focus Blurring** | Listens to window `blur` and document `visibilitychange`. | Pauses video play state and overlays a full-screen, high-opacity blur mask over the player context if the user switches tabs, minimizes the window, or clicks onto a secondary monitor. |
| **DevTools Timing Trap** | Runs an active background loop with a low-level `debugger` statement. | If the developer tools panel is open, the debugger triggers a breakpoint or lags execution time by >100ms, triggering automated playback suspension. |
| **Traceable Watermark** | Draws a semi-transparent, moving CSS-animated label displaying the user's name and email. | If a screenshot is captured physically (e.g. camera photo), the content is traceable back to the leaked student profile. |
| **Token-Secured Streams** | The native `<video>` source queries a secure chunk-streaming endpoint (`/api/videos/:id/stream`) requiring a temporary JWT token. | Prevents users from sharing static video file links or downloading the media source outside the app. |

### 2. Known Limitations & Gaps (Honest Boundaries)

- **OS-Level Snipping / Hardware Capture**: OS-level screenshot triggers (Snipping Tool, print-screen) communicate directly with the OS display compositor. Standard browser JS context cannot capture or block these operations. Blocking these requires compiled native wrappers (e.g. Electron with secure desktop display capture APIs) or hardware DRM.
- **Mobile Device Capture**: iOS and Android screenshot triggers are strictly sandboxed. Bypassing this boundary requires a Capacitor or React Native container applying OS-level secure flags (e.g., `FLAG_SECURE` in Android).
- **Media Download Interception**: Although streaming requests require JWT tokens, advanced scrapers checking the Chrome DevTools Network panel can extract media buffer chunks. Full protection requires HTTP Live Streaming (HLS) encryption keys and Widevine Content Decryption Modules.

<img width="1920" height="1080" alt="Screenshot 2026-07-15 003018" src="https://github.com/user-attachments/assets/6d1cc653-c33c-4ca0-816f-bf45886e6366" /><img width="1920" height="1080" alt="Screenshot 2026-07-15 012231" src="https://github.com/user-attachments/assets/47529aad-81eb-4425-bc4c-a7977dc844d3" />

<img width="1920" height="1080" alt="Screenshot 2026-07-15 003018" src="https://github.com/user-attachments/assets/6d1cc653-c33c-4ca0-816f-bf45886e6366" />
