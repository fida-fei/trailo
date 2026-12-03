function Result({ plan, onReset }) {
  return (
    <div className="min-h-screen flex flex-col items-center px-6 py-12 bg-cream">
      <h2 className="text-3xl font-bold mb-2 text-ink text-center">{plan.title}</h2>
      <p className="mb-8 text-forest text-center">{plan.summary}</p>

      <div className="w-full max-w-md flex flex-col gap-4 mb-8">
        {plan.stops.map((stop) => (
          <div
            key={stop.time + stop.name}
            className="bg-white rounded-2xl p-5 border-2 border-forest/20"
          >
            <p className="text-sm font-semibold text-forest">
              {stop.time} · {stop.duration}
            </p>
            <h3 className="text-xl font-bold text-ink">{stop.name}</h3>
            <p className="text-ink/70">{stop.why}</p>
          </div>
        ))}
      </div>

      <button
        onClick={onReset}
        className="px-8 py-4 rounded-full text-white text-lg font-semibold bg-forest"
      >
        Plan another
      </button>
    </div>
  )
}

export default Result