import type { Metadata } from 'next';
import { JetBrains_Mono, Rajdhani } from 'next/font/google';
import './globals.css';

// Monospace font for code, logs, and terminal-feel text
const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
  display: 'swap',
});

// Sharp, technical display font for headings
const rajdhani = Rajdhani({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-display',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'API Debugger Agent',
  description: 'Autonomous API Failure Detection & Debugging Control Center',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${jetbrainsMono.variable} ${rajdhani.variable}`}>
      <body
        className={`
          bg-slate-950 text-slate-100 antialiased min-h-screen
          font-mono
          [background-image:radial-gradient(ellipse_at_top,_rgba(56,189,248,0.04)_0%,_transparent_60%),
          linear-gradient(rgba(148,163,184,0.03)_1px,transparent_1px),
          linear-gradient(90deg,rgba(148,163,184,0.03)_1px,transparent_1px)]
          [background-size:auto,_32px_32px,_32px_32px]
        `}
      >
        {children}
      </body>
    </html>
  );
}