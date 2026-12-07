// This runs on the SERVER, not in the browser.
// Your secret key stays here, and visitors can never see it.

// If you get a 404 error, the model name is wrong or renamed.
// Check AI Studio for the current name and change it here only.
const MODEL = 'gemini-3.5-flash-lite'

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Use POST' })
  }

  const key = process.env.GEMINI_API_KEY
  if (!key) {
    return res.status(500).json({ error: 'Server is missing the API key' })
  }

      let body
  try {
    body = req.body || {}
  } catch {
    return res.status(400).json({ error: 'Invalid request' })
  }

  // Only these exact answers are allowed for the choice questions.
  const ALLOWED = {
    hours: ['2 hours', '4 hours', 'half day', 'full day'],
    startTime: ['morning', 'afternoon', 'evening'],
    transport: ['walking', 'two-wheeler', 'car', 'public transport'],
    energy: ['low', 'medium', 'high'],
    vibe: ['nature', 'food', 'culture', 'adventure', 'relaxed', 'nightlife'],
    budget: ['budget', 'mid-range', 'luxury'],
  }

  for (const [field, options] of Object.entries(ALLOWED)) {
    if (!options.includes(body[field])) {
      return res.status(400).json({ error: 'Please answer all questions' })
    }
  }

  // The place is free text, so it gets stricter checks.
  const place = String(body.place || '').trim()
  if (place.length < 2 || place.length > 80 || !/^[\p{L}\p{N}\s,.'-]+$/u.test(place)) {
    return res.status(400).json({ error: 'Please enter a valid place name' })
  }

  const { hours, startTime, transport, energy, vibe, budget } = body

  const prompt = `You are a local trip planner. Build ONE realistic plan.

The traveller:
- Location: ${place}
- Free time: ${hours}
- Starting: ${startTime}
- Getting around by: ${transport}
- Energy: ${energy}
- Vibe: ${vibe}
- Budget: ${budget}

Rules:
- Use only real, well-known places that exist in or near that location. Never invent a place.
- Keep it light: 2 hours = 1 to 2 stops, 4 hours = 2 to 3, half day = 3 to 4, full day = 4 to 5.
- Stops must be close together for the chosen transport. Leave travel time between stops.
- If energy is low, choose calm, easy stops with little walking.
- "time" is a clock time like "5:30 PM". "duration" is like "1 hour".
- "why" is one short sentence about why it fits this traveller.
- Do not use hype words like "world-famous", "legendary" or "unforgettable". Be plain and useful.
- Leave no unexplained gaps. If there is free time between stops, make it part of the plan (for example "walk to the next stop" or "rest").
- If you are not sure a place exists or is open at that time, choose a more general, well-known place instead.

Reply with ONLY this JSON and nothing else:
{"title": "string", "summary": "string", "stops": [{"time": "string", "name": "string", "duration": "string", "why": "string"}]}`

    const url = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`
  const options = {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: { responseMimeType: 'application/json', temperature: 0.7 },
    }),
  }

  // Google sometimes says "busy" (503). Try up to 3 times, waiting a little between tries.
  let response
  for (let attempt = 1; attempt <= 3; attempt++) {
    response = await fetch(url, options)
    if (response.status !== 503) break
    if (attempt < 3) await new Promise((r) => setTimeout(r, attempt * 1500))
  }

  if (response.status === 429) {
    return res.status(429).json({ error: 'Too many requests right now. Try again in a minute.' })
  }
    if (response.status === 503) {
    return res.status(503).json({ error: 'The AI is very busy right now. Please try again in a minute.' })
  }
  if (!response.ok) {
    console.error('Gemini error:', response.status, await response.text())
    return res.status(502).json({ error: 'The AI service had a problem. Try again.' })
  }

  const data = await response.json()
  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text

  let plan
  try {
    plan = JSON.parse(text)
  } catch {
    return res.status(502).json({ error: 'The AI sent a broken answer. Try again.' })
  }

  if (!plan.title || !Array.isArray(plan.stops) || plan.stops.length === 0) {
    return res.status(502).json({ error: 'The AI sent an incomplete plan. Try again.' })
  }

  return res.status(200).json(plan)
}