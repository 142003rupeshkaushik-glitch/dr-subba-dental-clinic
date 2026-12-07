import { useEffect, useState } from 'react'
import { openStatus } from '../data/clinic'

export function useOpenStatus() {
  const [s, setS] = useState(() => openStatus())
  useEffect(() => {
    const t = setInterval(() => setS(openStatus()), 60_000)
    return () => clearInterval(t)
  }, [])
  return s
}

export function OpenStatus({ className = '' }: { className?: string }) {
  const s = useOpenStatus()
  return (
    <span className={`inline-flex items-center gap-2 ${className}`}>
      <span className={`h-2.5 w-2.5 rounded-full ${s.open ? 'bg-success status-dot' : 'bg-muted/60'}`} aria-hidden="true" />
      <span>{s.label}</span>
    </span>
  )
}
