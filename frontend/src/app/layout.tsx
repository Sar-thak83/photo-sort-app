import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Among | Find yourself in the frame',
  description: 'Find the photos you’re in from a shared event album.',
  icons: { icon: '/photo-sort.svg' },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
