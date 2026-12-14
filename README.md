# Informal Features Race (online, with live leaderboard)

Students race to find the informal features in an academic paragraph.
The teacher projects a live leaderboard.

- Game for students: `https://<your-app>.onrender.com/`
- Leaderboard for the projector: `https://<your-app>.onrender.com/board`

## Deploy on Render (free)

1. Sign in at https://render.com with your GitHub account.
2. **New +** → **Web Service** → choose this repository.
3. Settings: Runtime **Node**, Build command `true` (or leave empty), Start command `node server.js`, Instance type **Free**.
4. Under **Environment**, add `TEACHER_PIN` with a PIN of your choice (used to clear the leaderboard). If you skip it, the PIN is `rwac`.
5. **Create Web Service**. After a minute or two the app is live at the URL Render shows.

## In class

- Open `/board` on the projector a couple of minutes before the lesson. The free plan sleeps after 15 minutes without visitors and takes about a minute to wake.
- Students open the main link, type their name and press Start.
- Ranking: finished players first, by score (higher wins), then time (faster wins). Players still going are shown below with progress bars.
- Between classes, type the PIN at the bottom of the board and press **Clear leaderboard**.
- Results are kept in memory only. They disappear when the app restarts or sleeps.

## Editing the paragraph

The paragraph and answer options are in the `PARA` list near the top of the script in `public/index.html`.
