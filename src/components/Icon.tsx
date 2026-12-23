type IconName = 'search' | 'back' | 'close' | 'left' | 'right' | 'up' | 'down' | 'plus' | 'today' | 'calendar' | 'timeline' | 'settings'

export function Icon({ name, size = 22 }: { name: IconName; size?: number }) {
  const props = {
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.35,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    'aria-hidden': true,
  }
  switch (name) {
    case 'search':
      return (
        <svg {...props}>
          <circle cx="11" cy="11" r="6.25" />
          <path d="M16 16.5 20 20.5" />
        </svg>
      )
    case 'back':
    case 'left':
      return (
        <svg {...props}>
          <path d="M14.5 5.5 8 12l6.5 6.5" />
        </svg>
      )
    case 'right':
      return (
        <svg {...props}>
          <path d="M9.5 5.5 16 12l-6.5 6.5" />
        </svg>
      )
    case 'close':
      return (
        <svg {...props}>
          <path d="M6 6l12 12M18 6 6 18" />
        </svg>
      )
    case 'up':
      return (
        <svg {...props}>
          <path d="M6 14.5 12 8l6 6.5" />
        </svg>
      )
    case 'down':
      return (
        <svg {...props}>
          <path d="M6 9.5 12 16l6-6.5" />
        </svg>
      )
    case 'plus':
      return (
        <svg {...props}>
          <path d="M12 5.5v13M5.5 12h13" />
        </svg>
      )
    case 'today':
      return (
        <svg {...props}>
          <rect x="4.5" y="4.5" width="6.2" height="6.2" rx="1.2" />
          <rect x="13.3" y="4.5" width="6.2" height="6.2" rx="1.2" />
          <rect x="4.5" y="13.3" width="6.2" height="6.2" rx="1.2" />
          <rect x="13.3" y="13.3" width="6.2" height="6.2" rx="1.2" />
        </svg>
      )
    case 'calendar':
      return (
        <svg {...props}>
          <rect x="4" y="5.5" width="16" height="14" rx="2" />
          <path d="M4 10h16M8 3.8v3.2M16 3.8v3.2" />
        </svg>
      )
    case 'timeline':
      return (
        <svg {...props}>
          <path d="M8 6h11M8 12h11M8 18h11" />
          <path d="M4.5 6h.01M4.5 12h.01M4.5 18h.01" />
        </svg>
      )
    case 'settings':
      return (
        <svg {...props}>
          <circle cx="12" cy="12" r="3" />
          <path d="M12 4.5v2M12 17.5v2M4.5 12h2M17.5 12h2M6.4 6.4l1.4 1.4M16.2 16.2l1.4 1.4M17.6 6.4l-1.4 1.4M7.8 16.2l-1.4 1.4" />
        </svg>
      )
  }
}
