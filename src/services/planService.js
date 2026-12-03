// This file is the ONLY place that knows how plans are made.
// Right now it returns a fake plan. Later we replace the inside
// of this function with a real AI call. Nothing else will change.

export async function generatePlan(request) {
  // Pretend the AI takes 1.5 seconds to think
  await new Promise((resolve) => setTimeout(resolve, 1500))

  return {
    title: `A ${request.vibe} plan for ${request.place}`,
    summary: `${request.hours}, ${request.energy} energy, ${request.budget} budget.`,
    stops: [
      {
        time: '5:30 PM',
        name: 'Sample place one',
        duration: '1 hour',
        why: `Fits your ${request.vibe} vibe and is close by.`,
      },
      {
        time: '7:00 PM',
        name: 'Sample place two',
        duration: '1 hour',
        why: 'A calm stop to end the evening.',
      },
    ],
  }
}