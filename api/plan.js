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

  const body = req.body || {}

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
    const answer = body[field]

    // 'vibe' is a list (1 to 3 items), every other field is a single value
    if (field === 'vibe') {
      const isValid =
        Array.isArray(answer) &&
        answer.length >= 1 &&
        answer.length <= 3 &&
        new Set(answer).size === answer.length &&
        answer.every((v) => options.includes(v))

      if (!isValid) {
        return res.status(400).json({ error: 'Please answer all questions' })
      }
      continue
    }

    if (!options.includes(answer)) {
      return res.status(400).json({ error: 'Please answer all questions' })
    }
  }

  // The place is free text, so it gets stricter checks.
  const place = String(body.place || '').trim()
  if (
    place.length < 2 ||
    place.length > 80 ||
    !/^[\p{L}\p{N}\s,.'-]+$/u.test(place)
  ) {
    return res.status(400).json({ error: 'Please enter a valid place name' })
  }

  const { hours, startTime, transport, energy, vibe, budget } = body
  const vibes = vibe.join(', ')

  const prompt = `You are a local trip planner. Build ONE realistic plan.

The traveller:
- Location: ${place}
- Free time: ${hours}
- Starting: ${startTime}
- Getting around by: ${transport}
- Energy: ${energy}
- Vibes (in order of priority): ${vibes}
- Budget: ${budget}

Rules:
- Use only real, well-known places that exist in or near that location. Never invent a place.
- Every stop must be a real place. Never make travel, riding, walking or resting its own stop.
- Never give more stops than this: 2 hours = 2, 4 hours = 3, half day = 4, full day = 5.
- Keep all stops in one area and order them so the route moves in one direction. Do not go back and forth.
- Stops must be close together for the chosen transport. Start each stop at a time that leaves room for the trip. If the trip is long, mention it in the "why" of that stop.
- If energy is low, choose calm, easy stops with little walking.
- If the traveller picked more than one vibe, mix them across the day and do not build the whole plan around one vibe. One stop can cover more than one vibe (for example a seaside cafe covers food and relaxed). If there are fewer stops than vibes, cover the first vibes in the list first.
- If the traveller picked only one vibe, at least half of the stops must clearly fit that vibe. The other stops should support it, not replace it.
- Do not put two meals or snacks closer than 2 hours apart.
- Do not schedule a stop before its usual opening time. If you are not sure of the opening time, choose a different stop.
- "time" is a clock time like "5:30 PM". "duration" is like "1 hour".
- "why" is one short sentence about why it fits this traveller.
- Do not use hype words like "world-famous", "legendary" or "unforgettable". Be plain and useful.
- If you are not sure a place exists or is open at that time, choose a more general, well-known place instead.
Reply with ONLY this JSON and nothing else:
{"title": "string", "summary": "string", "stops": [{"time": "string", "name": "string", "duration": "string", "why": "string"}]}`

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`
  const requestOptions = {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: {
        responseMimeType: 'application/json',
        temperature: 0.7,
      },
    }),
  }

  // Google sometimes says "busy" (503). Try up to 3 times, waiting a little between tries.
  let response
  for (let attempt = 1; attempt <= 3; attempt++) {
    response = await fetch(url, requestOptions)
    if (response.status !== 503) break
    if (attempt < 3) await new Promise((r) => setTimeout(r, attempt * 1500))
  }

  if (response.status === 429) {
    return res
      .status(429)
      .json({ error: 'Too many requests right now. Try again in a minute.' })
  }
  if (response.status === 503) {
    return res.status(503).json({
      error: 'The AI is very busy right now. Please try again in a minute.',
    })
  }
  if (!response.ok) {
    console.error('Gemini error:', response.status, await response.text())
    return res
      .status(502)
      .json({ error: 'The AI service had a problem. Try again.' })
  }

  const data = await response.json()
  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text

  let plan
  try {
    plan = JSON.parse(text)
  } catch {
    return res
      .status(502)
      .json({ error: 'The AI sent a broken answer. Try again.' })
  }

  if (!plan.title || !Array.isArray(plan.stops) || plan.stops.length === 0) {
    return res
      .status(502)
      .json({ error: 'The AI sent an incomplete plan. Try again.' })
  }

  return res.status(200).json(plan)
}