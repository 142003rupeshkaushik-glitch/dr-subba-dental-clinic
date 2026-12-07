import { useEffect } from 'react'

/** Injects page-specific JSON-LD into <head> and removes it on unmount. */
export function JsonLd({ id, data }: { id: string; data: object }) {
  useEffect(() => {
    const s = document.createElement('script')
    s.type = 'application/ld+json'
    s.id = `ld-${id}`
    s.text = JSON.stringify(data)
    document.head.appendChild(s)
    return () => s.remove()
  }, [id, data])
  return null
}
