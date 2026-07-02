const paths = {
  account: 'M4 20h16V8L12 3 4 8v12Zm3-2v-7h3v7H7Zm6 0v-7h4v7h-4ZM8 8l4-2.5L16 8H8Z',
  add: 'M11 5h2v6h6v2h-6v6h-2v-6H5v-2h6V5Z',
  appLauncher: 'M4 4h4v4H4V4Zm6 0h4v4h-4V4Zm6 0h4v4h-4V4ZM4 10h4v4H4v-4Zm6 0h4v4h-4v-4Zm6 0h4v4h-4v-4ZM4 16h4v4H4v-4Zm6 0h4v4h-4v-4Zm6 0h4v4h-4v-4Z',
  bell: 'M12 22a2.5 2.5 0 0 0 2.35-1.65h-4.7A2.5 2.5 0 0 0 12 22Zm7-5-2-2v-5a5 5 0 0 0-4-4.9V3h-2v2.1A5 5 0 0 0 7 10v5l-2 2v1h14v-1Z',
  chart: 'M5 19h14v2H3V3h2v16Zm2-2V9h3v8H7Zm5 0V5h3v12h-3Zm5 0v-6h3v6h-3Z',
  check: 'm9.2 16.2-4-4L3.8 13.6l5.4 5.4L20.2 8 18.8 6.6l-9.6 9.6Z',
  chevronDown: 'm7 9 5 5 5-5 1.4 1.4L12 16.8l-6.4-6.4L7 9Z',
  chevronRight: 'M9 6l6 6-6 6-1.4-1.4L12.2 12 7.6 7.4 9 6Z',
  close: 'm6.4 5 12.6 12.6-1.4 1.4L5 6.4 6.4 5Zm12.6 1.4L6.4 19 5 17.6 17.6 5 19 6.4Z',
  calculator: 'M6 2h12a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2Zm1 4v3h10V6H7Zm0 5v2h2v-2H7Zm4 0v2h2v-2h-2Zm4 0v2h2v-2h-2ZM7 15v2h2v-2H7Zm4 0v2h2v-2h-2Zm4 0v4h2v-4h-2Z',
  file: 'M6 2h8l6 6v14H6V2Zm7 1.5V9h5.5L13 3.5Z',
  sparkles: 'M12 2l1.8 4.9L18.7 8 13.8 9.8 12 14.7 10.2 9.8 5.3 8l4.9-1.1L12 2Zm7 11 1 2.7 2.7 1-2.7 1-1 2.7-1-2.7-2.7-1 2.7-1 1-2.7ZM5 14l.9 2.4 2.4.9-2.4.9L5 21l-.9-2.8L1.7 17l2.4-.9L5 14Z',
  sync: 'M12 6V3L8 7l4 4V8a4 4 0 1 1-4 4H6a6 6 0 1 0 6-6Z',
  upload: 'M12 3l5 5h-3v6h-4V8H7l5-5ZM5 18h14v2H5v-2Z',
  contact: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-7 9a7 7 0 0 1 14 0H5Z',
  delete: 'M7 21c-1.1 0-2-.9-2-2V7h14v12c0 1.1-.9 2-2 2H7ZM9 4h6l1 1h4v2H4V5h4l1-1Zm0 6v8h2v-8H9Zm4 0v8h2v-8h-2Z',
  edit: 'M4 17.25V21h3.75L18.8 9.95l-3.75-3.75L4 17.25Zm17.7-10.2a1 1 0 0 0 0-1.4l-2.35-2.35a1 1 0 0 0-1.4 0l-1.85 1.85 3.75 3.75 1.85-1.85Z',
  filter: 'M4 5h16v2l-6 6v6l-4 2v-8L4 7V5Z',
  gear: 'M19.4 13.5a7.8 7.8 0 0 0 0-3l2-1.5-2-3.5-2.4 1a8 8 0 0 0-2.6-1.5L14 2h-4l-.4 3a8 8 0 0 0-2.6 1.5l-2.4-1-2 3.5 2 1.5a7.8 7.8 0 0 0 0 3l-2 1.5 2 3.5 2.4-1a8 8 0 0 0 2.6 1.5l.4 3h4l.4-3a8 8 0 0 0 2.6-1.5l2.4 1 2-3.5-2-1.5ZM12 15a3 3 0 1 1 0-6 3 3 0 0 1 0 6Z',
  home: 'M3 11 12 4l9 7v10h-6v-6H9v6H3V11Z',
  kanban: 'M4 5h5v14H4V5Zm6 0h4v10h-4V5Zm5 0h5v16h-5V5Z',
  lead: 'M12 2a7 7 0 0 1 7 7c0 5-7 13-7 13S5 14 5 9a7 7 0 0 1 7-7Zm0 9.5A2.5 2.5 0 1 0 12 6a2.5 2.5 0 0 0 0 5.5Z',
  list: 'M4 6h2v2H4V6Zm4 0h12v2H8V6Zm-4 5h2v2H4v-2Zm4 0h12v2H8v-2Zm-4 5h2v2H4v-2Zm4 0h12v2H8v-2Z',
  mail: 'M4 5h16v14H4V5Zm8 8 6-5H6l6 5Zm0 2.5L6 10.5V17h12v-6.5l-6 5Z',
  opportunity: 'M12 2a6 6 0 0 1 6 6c0 2.5-1.5 4.7-3.7 5.6V16h-4.6v-2.4A6 6 0 0 1 12 2Zm-2 16h4v2h-4v-2Zm1-8h2V6h-2v4Zm0 2v2h2v-2h-2Z',
  phone: 'M6.6 10.8a15.7 15.7 0 0 0 6.6 6.6l2.2-2.2c.3-.3.8-.4 1.2-.3 1.3.4 2.6.6 4 .6.8 0 1.4.6 1.4 1.4v3.7c0 .8-.6 1.4-1.4 1.4A18.6 18.6 0 0 1 2 3.4C2 2.6 2.6 2 3.4 2H7c.8 0 1.4.6 1.4 1.4 0 1.4.2 2.7.6 4 .1.4 0 .9-.3 1.2l-2.1 2.2Z',
  report: 'M5 3h14v18H5V3Zm3 4h8V5H8v2Zm0 4h8V9H8v2Zm0 4h4v-2H8v2Zm6 2h2v-4h-2v4Zm-6 0h2v-4H8v4Z',
  search: 'M10.5 4a6.5 6.5 0 0 1 5.1 10.5l4 4-1.4 1.4-4-4A6.5 6.5 0 1 1 10.5 4Zm0 2a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9Z',
  task: 'M5 3h14v18H5V3Zm4 6 1.5 1.5L15 6l1.4 1.4-5.9 5.9L7.6 10.4 9 9Zm0 7h7v-2H9v2Z',
  table: 'M3 5h18v14H3V5Zm2 2v3h5V7H5Zm7 0v3h7V7h-7Zm-7 5v5h5v-5H5Zm7 0v5h7v-5h-7Z',
  user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-8 9a8 8 0 0 1 16 0H4Z'
};

export default function Icon({ name, size = 18, className = '', title }) {
  return (
    <svg
      className={`icon ${className}`}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      aria-hidden={title ? undefined : true}
      role={title ? 'img' : undefined}
      focusable="false"
    >
      {title ? <title>{title}</title> : null}
      <path fill="currentColor" d={paths[name] || paths.home} />
    </svg>
  );
}
