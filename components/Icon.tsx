const PATHS: Record<string, React.ReactNode> = {
  further: <path d="M11 6l-6 6 6 6M19 6l-6 6 6 6" />,
  nope: <path d="M6 6l12 12M18 6L6 18" />,
  like: <path d="M12 20s-7-4.4-7-10a4 4 0 017-2.6A4 4 0 0119 10c0 5.6-7 10-7 10z" />,
  closer: <path d="M5 6l6 6-6 6M13 6l6 6-6 6" />,
  save: <path d="M12 3.5l2.6 5.400 5.9.8-4.3 4.100 1 5.9L12 16.9 6.8 19.7l1-5.9L3.5 9.7l5.9-.8z" />,
  undo: <path d="M9 5L4 10l5 5M4 10h10a6 6 0 016 6v2" />,
  fresh: <path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5L18 18M18 6l-2.5 2.5M8.5 15.5L6 18" />,
  sound: <path d="M4 10v4h4l5 4V6L8 10zM16.5 8.5a5 5 0 010 7" />,
  muted: <path d="M4 10v4h4l5 4V6L8 10zM16 9.5l5 5M21 9.5l-5 5" />,
  play: <path d="M6 5h12a2 2 0 012 2v10a2 2 0 01-2 2H6a2 2 0 01-2-2V7a2 2 0 012-2zM4 10h16" />,
  taste: <path d="M5 19V11M12 19V5M19 19v-5" />,
};

export function Icon({ name }: { name: string }) {
  return (
    <svg className="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      {PATHS[name]}
    </svg>
  );
}
