// The browser calls OUR server function, never Google directly.
export async function generatePlan(request) {
  const response = await fetch('/api/plan', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(request),
  })

  // The reply might not be JSON (for example from the firewall), so don't crash on it.
  const data = await response.json().catch(() => ({}))

  if (!response.ok) {
    if (response.status === 429) {
      throw new Error('You have reached the limit for now. Please wait a few minutes and try again.')
    }
    throw new Error(typeof data.error === 'string' ? data.error : 'Something went wrong. Please try again.')
  }

  return data
}