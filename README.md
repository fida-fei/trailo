# Trailo

An AI trip planner for people with limited time and energy. Answer a few quick questions (where you are, how much time you have, your energy, your vibe and budget) and Trailo builds a realistic plan with a small number of stops that fit your day.

**Live demo:** https://trailo-three.vercel.app

## Screenshots

| Pick your vibes | Your one-day plan |
|---|---|
| ![Vibe selection step](docs/screenshot-form.png) | ![Generated one-day plan](docs/screenshot-result.png) |

## Why I built it

Most trip planners assume you have a full day and lots of energy. Real people have a free evening after work or a single day off in an unfamiliar town. Trailo plans for that: fewer stops, close together, matched to how tired you are.

## How it works

1. A step-by-step form collects seven inputs: place, free time, start time, transport, energy, vibe and budget.
2. The React app sends the answers to a serverless API function.
3. The function builds a prompt, calls the Gemini API, and validates the JSON that comes back.
4. The app shows the plan as a timeline of stops.

The API key is stored on the server. It is never in the browser code.

## Tech stack

- **Frontend:** React 19, Vite, Tailwind CSS
- **Backend:** Vercel serverless function (Node.js)
- **AI:** Google Gemini API (free tier)
- **Tools:** Git, GitHub, Vercel CLI

## Run it locally

1. Clone the repo and run `npm install`.
2. Install the Vercel CLI: `npm i -g vercel`.
3. Get a free Gemini API key from Google AI Studio.
4. Log in with `vercel login`, then link the project with `vercel dev`.
5. Store the key: `vercel env add GEMINI_API_KEY development`.
6. Start the app with `vercel dev` and open `http://localhost:3000`.

## Known limitations

- The AI can suggest places that do not exist or are closed. Places are not yet checked against real map data.
- The free Gemini tier has strict rate limits, so heavy use may show a "try again" message.

## Roadmap

- [ ] Verify places against real map data
- [ ] Show stops on a map
- [ ] Add a food preference question
- [ ] Save and share plans
- [ ] Deploy publicly

## Author

Fathima Fida C: [GitHub](https://github.com/fida-fei)