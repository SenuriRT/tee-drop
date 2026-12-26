# Tee Drop

A Tetris game with a cozy pixel look, set at a night train station. Stack the falling pieces, clear lines and climb the leaderboard. Tee, a small T-shaped mascot, watches you play, celebrates your line clears and panics when the stack gets too high.

> This is a fan-made learning project. It is not affiliated with or endorsed by The Tetris Company. Tetris is a registered trademark of its owner.

## Features

- Classic block stacking with levels, combos and a preview of the next pieces
- Tee, an animated mascot that reacts to the game and to your clicks
- A landing guide you can switch on or off
- An online leaderboard with the top 10 scores
- Keyboard controls on computers and touch controls on phones
- Support for the reduced motion setting

## Controls

| Action | Keyboard | Touch |
| --- | --- | --- |
| Move | Left / Right arrow | Drag sideways |
| Turn | Up arrow | Tap |
| Soft drop | Down arrow | Drag down |
| Hard drop | Space | Flick down |
| Pause | P or Esc | Pause button |
| Restart | R | Pause menu |
| Landing guide | G | Guide button |

## Built with

- Next.js, React and TypeScript
- Tailwind CSS
- HTML canvas for the board and the scenery
- GSAP for Tee's animations
- Postgres on Neon, with Drizzle ORM
- Vitest

## Getting started

You need Node.js 22 and a Postgres database, such as a free one from [Neon](https://neon.com).

1. Install the packages:

   ```bash
   npm install
   ```

2. Create a file named `.env.local` in the project folder:

   ```bash
   DATABASE_URL="your pooled connection string"
   DATABASE_URL_UNPOOLED="your direct connection string"
   ```

   Keep this file private. Git already ignores it.

3. Create the tables:

   ```bash
   npm run db:migrate
   ```

4. Start the game:

   ```bash
   npm run dev
   ```

5. Open http://localhost:3000.

## Commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts the game for development |
| `npm run build` | Builds the production version |
| `npm start` | Runs the production version |
| `npm test` | Runs the tests |
| `npm run lint` | Checks the code style |
| `npm run typecheck` | Checks the types |
| `npm run db:generate` | Creates a migration after a table change |
| `npm run db:migrate` | Applies migrations to the database |

## Project structure

```text
drizzle/           Database migrations
src/app/           Page, layout and server actions
src/components/    Screens, boxes and buttons
src/db/            Database connection and tables
src/game/          Game rules, drawing and controls
src/leaderboard/   Score checks and database queries
src/scene/         The night station
src/tee/           Tee's moods, poses and animations
```

## How scores are saved

1. The server records when a game starts.
2. At game over, the player enters a name.
3. The server checks that the score is possible for that game, then saves it. Each game can be saved only once.

The browser never connects to the database directly.
