# Data Skills Lab

Lessons, shadow-code typing practice and an AI tutor for Python, R, SQL, Hadoop, Spark and cloud.

- `index.html`, `app.css`, `app.js`: the app (sign-in, lessons, job tickets, study reports).
- `runner.js`: runs Python and R in the browser.
- `api/tutor.js`: AI tutor via the Gemini API, for the signed-in owner only. Needs `GEMINI_API_KEY`.
- Supabase: `lab_members`, `lab_user_progress`, `lab_activity`, `lab_visits`, all with row level security.
- `workspace/`: the Codespaces work environment.

This branch is independent from `main`.
