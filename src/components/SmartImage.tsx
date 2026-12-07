import { motion } from 'framer-motion'
import { useState } from 'react'
import type { ResolvedImage } from '../data/images'
import { ease } from './motion'

/**
 * Renders a resolved image inside a fixed frame (the frame owns the size, so a
 * missing or failed image never shifts the layout). Shows a discreet
 * "Representative image" label for temporary stock photos.
 */
export function SmartImage({
  image,
  sizes,
  className = '',
  imgClassName = '',
  priority = false,
  position = 'center',
  label = true,
  zoomOnHover = false,
  reveal = false,
  labelPosition = 'bottom-left',
}: {
  labelPosition?: 'bottom-left' | 'top-left' | 'bottom-right' | 'top-right'
  image: ResolvedImage | null
  sizes: string
  className?: string
  imgClassName?: string
  priority?: boolean
  position?: string
  label?: boolean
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
      {show && image.representative && label && (
        <span className={`absolute z-[1] rounded-full ${labelPosition === 'top-left' ? 'left-4 top-4' : labelPosition === 'bottom-right' ? 'bottom-3 right-3' : labelPosition === 'top-right' ? 'right-4 top-4' : 'bottom-3 left-3'}`} data-label="representative">
          <span className="block rounded-full bg-white/85 px-2.5 py-1 text-[0.66rem] font-medium tracking-wide text-body backdrop-blur">
          Representative image
          </span>
        </span>
      )}
    </div>
  )
}
