# Data Skills Lab

Lessons, shadow-code typing practice and an AI tutor for Python, R, SQL, Hadoop, Spark and cloud.

- `index.html`: the whole app (SQL runs in the browser).
- `api/tutor.js`: AI tutor via Vercel AI Gateway. Needs the `LAB_PASSCODE` environment variable.
- Progress syncs to Supabase (`lab_progress` table, access only through `lab_load` / `lab_save`).

This branch is independent from `main`.
