# Guys trip 2027

Trip planner page: pick your name, tap the days you're free, rank the spots, browse the houses.

- `index.html` and `img/`: the page
- `api/people.js`: saves and lists everyone's picks in an Upstash Redis database connected through Vercel

## Setup on Vercel
1. Import this repo in Vercel (Add New → Project).
2. In the project, open Storage → Create Database → Upstash (Redis) → connect it to this project.
3. Redeploy. The page saves answers once the database is connected.

To add or change names, edit `NAMES` in both `index.html` and `api/people.js`.
