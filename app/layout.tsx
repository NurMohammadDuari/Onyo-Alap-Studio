import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Onyo Alap Studio',
  description:
    'Visual DNA reverse-engineering, Next.js/React/Remotion paper-craft illustration engine, autonomous AI director, and storyboard-gated video production studio.',
  openGraph: {
    title: 'Onyo Alap Studio',
    description:
      'Visual DNA reverse-engineering, Next.js/React/Remotion paper-craft illustration engine, autonomous AI director, and storyboard-gated video production studio.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Onyo Alap Studio',
    description:
      'Visual DNA reverse-engineering, Next.js/React/Remotion paper-craft illustration engine, autonomous AI director, and storyboard-gated video production studio.',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body suppressHydrationWarning className="min-h-screen bg-[#F8F9FA] text-slate-900">
        {children}
      </body>
    </html>
  );
}
