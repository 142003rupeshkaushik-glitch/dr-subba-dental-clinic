import { motion } from 'framer-motion'
import { useState } from 'react'
import type { ResolvedImage } from '../data/images'
import { ease } from './motion'

/**
 * Renders a resolved image inside a fixed frame (the frame owns the size, so a
 * missing or failed image never shifts the layout).
 */
export function SmartImage({
  image,
  sizes,
  className = '',
  imgClassName = '',
  priority = false,
  position = 'center',
  zoomOnHover = false,
  reveal = false,
}: {
  image: ResolvedImage | null
  sizes: string
  className?: string
  imgClassName?: string
  priority?: boolean
  position?: string
  zoomOnHover?: boolean
  reveal?: boolean
}) {
  const [failed, setFailed] = useState(false)
  const show = image && !failed
  return (
    <div className={`relative overflow-hidden bg-gradient-to-br from-surface via-pale to-white ${className}`}>
      {show && (
        <motion.img
          src={image.src}
          srcSet={image.srcSet}
          sizes={sizes}
          alt={image.alt}
          loading={priority ? 'eager' : 'lazy'}
          decoding={priority ? 'sync' : 'async'}
          // @ts-expect-error fetchpriority is valid HTML, not yet in React's types for motion.img
          fetchpriority={priority ? 'high' : 'auto'}
          onError={() => setFailed(true)}
          className={`absolute inset-0 h-full w-full object-cover ${zoomOnHover ? 'transition-transform duration-[1.1s] ease-[var(--ease-smooth)] group-hover:scale-[1.06]' : ''} ${imgClassName}`}
          style={{ objectPosition: position }}
          {...(reveal
            ? { initial: { scale: 1.12 }, whileInView: { scale: 1 }, viewport: { once: true }, transition: { duration: 1.5, ease } }
            : {})}
        />
      )}
      {!show && <div className="absolute inset-0 dot-grid opacity-60" aria-hidden="true" />}
    </div>
  )
}
