// Editorial section heading: overline, display title and an optional support line.
export default function SectionHeading({
  kicker,
  title,
  sub,
  light = false,
  align = 'left',
  index,
  className = '',
}) {
  const center = align === 'center'
  return (
    <div className={`relative flex flex-col ${center ? 'items-center text-center' : 'items-start text-left'} ${className}`}>
      {kicker && (
        <span className={`eyebrow mb-5 ${light ? 'eyebrow-light text-white/55' : 'text-muted'}`}>
          {kicker}
        </span>
      )}
      <div className="relative w-full">
        <h2 className={`display text-[clamp(2.1rem,5.4vw,4.1rem)] ${light ? 'text-white' : 'text-ink'}`}>
          {title}
        </h2>
        <span
          aria-hidden="true"
          className={`animate-line-grow mt-5 block h-px w-20 ${light ? 'bg-white/40' : 'bg-ink/25'}`}
        />
      </div>
      {sub && (
        <p className={`lead mt-5 max-w-xl ${light ? 'text-white/60' : 'text-ink/60'}`}>{sub}</p>
      )}
      {index && (
        <span
          className={`absolute right-0 top-0 hidden font-display text-xs font-semibold tracking-widest md:block ${
            light ? 'text-white/35' : 'text-ink/35'
          }`}
        >
          {index}
        </span>
      )}
    </div>
  )
}
