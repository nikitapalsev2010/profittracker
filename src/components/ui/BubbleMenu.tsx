'use client';

import { useState, useRef, useEffect, type CSSProperties, type ReactNode } from 'react';
import { gsap } from 'gsap';

import './BubbleMenu.css';

export interface BubbleMenuItem {
  label: string;
  href: string;
  ariaLabel?: string;
  rotation?: number;
  hoverStyles?: { bgColor?: string; textColor?: string };
}

const DEFAULT_ITEMS: BubbleMenuItem[] = [
  { label: 'Обзор', href: '#dashboard', rotation: -8, hoverStyles: { bgColor: '#14202a', textColor: '#f3f7f8' } },
  { label: 'Товары', href: '#products', rotation: 8, hoverStyles: { bgColor: '#14202a', textColor: '#f3f7f8' } },
  { label: 'Калькулятор', href: '#calculator', rotation: 8, hoverStyles: { bgColor: '#14202a', textColor: '#f3f7f8' } },
  { label: 'Пользователи', href: '#users', rotation: 8, hoverStyles: { bgColor: '#14202a', textColor: '#f3f7f8' } },
];

export default function BubbleMenu({
  logo: _logo,
  onMenuClick,
  onSelect,
  className,
  style,
  menuAriaLabel = 'Открыть меню',
  menuBg = '#14202a',
  menuContentColor = '#f3f7f8',
  useFixedPosition = true,
  items,
  animationEase = 'back.out(1.5)',
  animationDuration = 0.5,
  staggerDelay = 0.08,
}: {
  logo?: ReactNode;
  onMenuClick?: (open: boolean) => void;
  onSelect?: (href: string) => void;
  className?: string;
  style?: CSSProperties;
  menuAriaLabel?: string;
  menuBg?: string;
  menuContentColor?: string;
  useFixedPosition?: boolean;
  items?: BubbleMenuItem[];
  animationEase?: string;
  animationDuration?: number;
  staggerDelay?: number;
}) {
  void _logo;
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [showOverlay, setShowOverlay] = useState(false);

  const overlayRef = useRef<HTMLDivElement>(null);
  const bubblesRef = useRef<(HTMLAnchorElement | null)[]>([]);
  const labelRefs = useRef<(HTMLSpanElement | null)[]>([]);

  const menuItems = items?.length ? items : DEFAULT_ITEMS;
  const containerClassName = ['bubble-menu', useFixedPosition ? 'fixed' : 'absolute', className]
    .filter(Boolean)
    .join(' ');

  const handleToggle = () => {
    const next = !isMenuOpen;
    if (next) setShowOverlay(true);
    setIsMenuOpen(next);
    onMenuClick?.(next);
  };

  useEffect(() => {
    const overlay = overlayRef.current;
    const bubbles = bubblesRef.current.filter(Boolean) as HTMLAnchorElement[];
    const labels = labelRefs.current.filter(Boolean) as HTMLSpanElement[];
    if (!overlay || !bubbles.length) return;

    if (isMenuOpen) {
      gsap.set(overlay, { display: 'flex' });
      gsap.killTweensOf([...bubbles, ...labels]);
      gsap.set(bubbles, { scale: 0, transformOrigin: '50% 50%' });
      gsap.set(labels, { y: 16, autoAlpha: 0 });

      bubbles.forEach((bubble, i) => {
        const delay = i * staggerDelay + gsap.utils.random(-0.03, 0.03);
        const tl = gsap.timeline({ delay });
        tl.to(bubble, { scale: 1, duration: animationDuration, ease: animationEase });
        if (labels[i]) {
          tl.to(labels[i], {
            y: 0, autoAlpha: 1, duration: animationDuration, ease: 'power3.out',
          }, `-=${animationDuration * 0.9}`);
        }
      });
    } else if (showOverlay) {
      gsap.killTweensOf([...bubbles, ...labels]);
      gsap.to(labels, { y: 16, autoAlpha: 0, duration: 0.18, ease: 'power3.in' });
      gsap.to(bubbles, {
        scale: 0, duration: 0.18, ease: 'power3.in',
        onComplete: () => { gsap.set(overlay, { display: 'none' }); setShowOverlay(false); },
      });
    }
  }, [isMenuOpen, showOverlay, animationEase, animationDuration, staggerDelay, onMenuClick]);

  useEffect(() => {
    const onResize = () => {
      if (!isMenuOpen) return;
      const isDesktop = window.innerWidth >= 900;
      bubblesRef.current.forEach((bubble, i) => {
        const item = menuItems[i];
        if (bubble && item) gsap.set(bubble, { rotation: isDesktop ? (item.rotation ?? 0) : 0 });
      });
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [isMenuOpen, menuItems]);

  return (
    <>
      <nav className={containerClassName} style={style} aria-label="Навигация">
        <button
          type="button"
          className={`bubble toggle-bubble menu-btn ${isMenuOpen ? 'open' : ''}`}
          onClick={handleToggle}
          aria-label={menuAriaLabel}
          aria-pressed={isMenuOpen}
          style={{ background: menuBg }}
        >
          <span className="menu-line" style={{ background: menuContentColor }} />
          <span className="menu-line short" style={{ background: menuContentColor }} />
        </button>
      </nav>

      {showOverlay && (
        <div ref={overlayRef} className={`bubble-menu-items ${useFixedPosition ? 'fixed' : 'absolute'}`} aria-hidden={!isMenuOpen}>
          <ul className="pill-list" role="menu" aria-label="Разделы">
            {menuItems.map((item, idx) => (
              <li key={idx} role="none" className="pill-col">
                <a
                  role="menuitem"
                  href={item.href}
                  aria-label={item.ariaLabel || item.label}
                  className="pill-link"
                  onClick={(e) => {
                    e.preventDefault()
                    onSelect?.(item.href)
                    setIsMenuOpen(false)
                    onMenuClick?.(false)
                  }}
                  style={{
                    '--item-rot': `${item.rotation ?? 0}deg`,
                    '--pill-color': '#14202a',
                    '--hover-bg': item.hoverStyles?.bgColor || '#14202a',
                    '--hover-color': item.hoverStyles?.textColor || '#f3f7f8',
                  } as CSSProperties}
                  ref={el => { bubblesRef.current[idx] = el; }}
                >
                  <span className="pill-label" ref={el => { labelRefs.current[idx] = el; }}>
                    {item.label}
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}
    </>
  );
}
