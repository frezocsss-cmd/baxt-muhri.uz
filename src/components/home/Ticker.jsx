import { useLang } from '../../i18n.jsx'

export default function Ticker() {
  const { t } = useLang()
  const items = t('ticker')
  const list = Array.isArray(items) ? items : []
  const row = [...list, ...list]

  return (
    <div className="relative overflow-hidden border-y border-white/10 bg-ink" aria-hidden="true">
      <div className="animate-marquee flex w-max items-center py-4" data-ticker-track>
        {row.map((item, i) => (
          <span
            key={i}
            className="flex items-center gap-10 whitespace-nowrap pr-10 text-[10px] font-semibold uppercase tracking-[0.32em] text-white/40 sm:text-[11px]"
          >
            {item}
            <span className="h-1 w-1 rotate-45 bg-red" />
          </span>
        ))}
      </div>
    </div>
  )
}
