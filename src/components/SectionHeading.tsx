export function SectionHeading({
  label,
  heading,
  sub,
  className = '',
}: {
  label: string
  heading: string[]
  sub?: string
  className?: string
}) {
  return (
    <div className={className}>
      <p className="eyebrow mb-4 flex items-center gap-3 text-[0.8rem] font-semibold text-accent">
        <span className="h-px w-8 bg-accent" aria-hidden="true" />
        {label}
      </p>
      <h2 className="display text-[clamp(1.75rem,5.4vw,3.25rem)] font-extrabold text-ink">
        {heading[0]} <span className="text-accent">{heading[1]}</span>
      </h2>
      {sub && <p className="mt-4 max-w-xl text-base text-muted sm:text-lg">{sub}</p>}
    </div>
  )
}
