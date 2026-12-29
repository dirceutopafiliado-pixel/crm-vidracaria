const paths = {
  logo: <><path d="m12 2 9 5-9 5-9-5 9-5Z"/><path d="m3 12 9 5 9-5M3 17l9 5 9-5"/></>,
  board: <><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 8v8m6-8v6"/></>,
  users: <><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2m20 0v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8"/><circle cx="9" cy="7" r="4"/></>,
  plus: <path d="M12 5v14M5 12h14"/>,
  search: <><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></>,
  bell: <><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9m-8 12a2 2 0 0 0 4 0"/></>,
  chevron: <path d="m6 9 6 6 6-6"/>,
  inbox: <><path d="M4 4h16l2 9v5a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-5l2-9Z"/><path d="M2 13h6l2 3h4l2-3h6"/></>,
  calendar: <><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18"/></>,
  coin: <><circle cx="12" cy="12" r="9"/><path d="M12 6v12m3-9h-4a1.5 1.5 0 0 0 0 3h2a1.5 1.5 0 0 1 0 3H9"/></>,
  check: <path d="m5 12 4 4L19 6"/>,
  checkCircle: <><circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/></>,
  filter: <path d="M4 7h16M7 12h10m-7 5h4"/>,
  list: <path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/>,
  more: <><circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/></>,
  whatsapp: <><path d="M20 11.5a8 8 0 0 1-11.9 7L4 20l1.4-4.1A8 8 0 1 1 20 11.5Z"/><path d="M9 8.5c-.4 2.7 1.8 4.9 4.5 5.5.9.2 1.5-.3 1.5-1l-2-1-.8.5a5 5 0 0 1-1.7-1.7l.5-.8-1-2c-.5-.2-.9.1-1 .5Z"/></>,
  database: <><ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/></>,
  x: <path d="m6 6 12 12M18 6 6 18"/>,
  menu: <path d="M4 6h16M4 12h16M4 18h16"/>,
  arrow: <path d="M7 17 17 7M7 7h10v10"/>,
  edit: <><path d="m14 5 5 5M4 20l4-.8L20 7l-4-4L4.8 15Z"/></>,
  trash: <path d="M4 7h16M9 7V4h6v3m3 0-1 13H7L6 7m4 4v5m4-5v5"/>,
  ruler: <><rect x="3" y="8" width="18" height="8" rx="2" transform="rotate(-35 12 12)"/><path d="m8 12 1 2m3-5 1 2m3-5 1 2"/></>,
  clock: <><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></>,
  phone: <path d="M4 5c0-1 1-2 2-2h3l2 5-2 2a12 12 0 0 0 5 5l2-2 5 2v3c0 1-1 2-2 2C11 20 4 13 4 5Z"/>,
}

export function Icon({ name, size = 18, ...props }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>{paths[name]}</svg>
}
