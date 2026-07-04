# Route Planner Mini Program

## What this project builds

A WeChat mini program MVP for destination-first travel planning. Users pick a city, choose a 1-7 day date range, select one of four planning styles, adjust a multi-day itinerary, supplement places from the map, and save future or historical plans locally.

## Open locally

1. Open WeChat DevTools.
2. Import this folder as a mini program project.
3. Use a valid appid if you need real map capability.
4. Start from `pages/home/index`.

## Core flow

1. Choose a destination city from the home page picker.
2. Select a start and end date within 1-7 days.
3. Pick one of four plan types: 特种兵, 轻松游, 品质游, 自定义路线.
4. Adjust each trip day by time period and optionally add map POIs.
5. Open detail, continue editing if needed, and save the plan locally.

## Current storage behavior

- Saved routes are upserted by `id`, so re-saving updates an existing plan instead of duplicating it.
- Draft routes are stored separately so unfinished edits can be resumed.
- Legacy single-day route records are migrated on read into the canonical multi-day structure.
