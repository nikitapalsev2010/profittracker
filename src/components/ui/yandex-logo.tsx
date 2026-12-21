import type { CSSProperties } from 'react'

/** Знак Яндекса: белая «Я» на фирменном красном квадрате. */
export default function YandexLogo({ size = 28, className = '' }: { size?: number; className?: string }) {
  return (
    <span
      className={`inline-grid place-items-center flex-shrink-0 ${className}`}
      style={{
        width: size,
        height: size,
        background: '#FC3F1D',
        borderRadius: Math.round(size * 0.22),
        color: '#fff',
        fontFamily: 'Arial, Helvetica, sans-serif',
        fontWeight: 700,
        fontSize: Math.round(size * 0.72),
        lineHeight: 1,
      } as CSSProperties}
      role="img"
      aria-label="Яндекс"
    >
      Я
    </span>
  )
}
