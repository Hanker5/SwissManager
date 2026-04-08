# Swiss Manager

A Magic: The Gathering tournament manager that handles Swiss-format pairings with official MTG tiebreakers (match win %, game win %, opponent match win %, opponent game win %).

## Instructions for Build and Use

Steps to build and/or run the software:

1. Install dependencies: `npm install`
2. Start the dev server: `npm run dev`
3. Open the local URL shown in the terminal (typically `http://localhost:5173`)

Instructions for using the software:

1. Click **Create Tournament**, enter a name, number of rounds, pods, and time limit
2. Add players, assign them to draft pods, then start the tournament
3. Record match results each round; standings update automatically

## Development Environment

To recreate the development environment, you need the following software and/or libraries with the specified versions:

* Node.js 18+
* React 18 with TypeScript
* Vite (build tool)
* Tailwind CSS (styling)
* Zustand (state management)
* React Router v6

## Useful Websites to Learn More

I found these websites useful in developing this software:

* [MTG Tournament Rules – Tiebreaker Procedures](https://magic.wizards.com/en/rules)
* [Zustand State Management Docs](https://zustand-demo.pmnd.rs/)
* [Vite Documentation](https://vitejs.dev/)

## Future Work

The following items I plan to fix, improve, and/or add to this project in the future:

* [ ] Export standings/pairings to printable format
* [ ] Support for top-8 single-elimination bracket after Swiss rounds
* [ ] Persistent storage across browser sessions (currently resets on refresh)
