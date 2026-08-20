export function PixelButton({ children, onClick, variant = 'outline', className = '', type = 'button', ...rest }) {
  const base =
    'sharp inline-flex items-center gap-1 px-3 py-1.5 font-dot text-lg uppercase tracking-wide transition-colors'
  const styles =
    variant === 'solid'
      ? 'bg-accent text-black hover:bg-bone hover:text-black border border-accent'
      : variant === 'ghost'
        ? 'border border-bone text-bone hover:bg-bone hover:text-black'
        : 'dot-border-light border border-bone text-bone hover:border-accent hover:text-accent'

  return (
    <button type={type} onClick={onClick} className={`${base} ${styles} ${className}`} {...rest}>
      {children}
    </button>
  )
}

export function Tag({ children, className = '' }) {
  return (
    <span className={`inline-block font-dot text-sm uppercase tracking-[0.2em] text-smoke-3 ${className}`}>
      {children}
    </span>
  )
}

export function Panel({ children, className = '', ...rest }) {
  return (
    <div className={`dot-border bg-black p-4 ${className}`} {...rest}>
      {children}
    </div>
  )
}