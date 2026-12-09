const paths = {
  archive: 'M4 7h16v13H4zM3 4h18v3H3zM10 11h4',
  portrait: 'M4 4h16v16H4zM8 20v-2a4 4 0 0 1 8 0v2M15 10a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z',
  arrow: 'M4 12h15m-6-6 6 6-6 6',
  download: 'M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4',
  check: 'm5 12 4 4L19 6',
  focus: 'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',
};

export default function Icon({ name }: { name: keyof typeof paths }) {
  return (
    <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <path d={paths[name]} />
    </svg>
  );
}
