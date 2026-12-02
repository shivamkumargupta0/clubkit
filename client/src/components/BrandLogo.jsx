export default function BrandLogo({ dark = false, size = 'md' }) {
  const boxSize = size === 'sm' ? 'w-7 h-7 rounded-lg' : 'w-8 h-8 rounded-lg'
  const textSize = size === 'sm' ? 'text-base' : 'text-lg'
  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <span className={`${boxSize} ${dark ? 'bg-lime text-dark' : 'bg-primary text-white'} flex items-center justify-center flex-shrink-0 shadow-sm`}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4">
          <rect x="3" y="7" width="18" height="13" rx="2" />
          <path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
          <path d="M3 12h18" />
        </svg>
      </span>
      <span className={`font-extrabold tracking-tight ${textSize} ${dark ? 'text-white' : 'text-dark'}`}>
        Club<span className={dark ? 'text-lime' : 'text-primary'}>Kit</span>
      </span>
    </span>
  )
}
