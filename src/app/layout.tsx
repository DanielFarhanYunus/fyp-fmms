import type { Metadata } from 'next';
import './globals.css';
import { AuthProvider } from '@/lib/auth-context';
import { ThemeProvider } from '@/lib/theme-context';
import { PersistentAppFrame } from '@/components/layout/shell';

export const metadata: Metadata = {
  title: 'AMKOR FMMS — Facility Maintenance Management System',
  description:
    'Semiconductor equipment maintenance management system for AMKOR Technology Malaysia Sdn. Bhd. (Telok Panglima Garang).',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full dark" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Fira+Code:wght@400;500;600;700&family=Fira+Sans:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body
        className="h-full bg-slate-100 text-slate-900 dark:bg-[#0F172A] dark:text-slate-50 antialiased font-sans overflow-x-hidden"
        suppressHydrationWarning
      >
        <ThemeProvider>
          <AuthProvider>
            <PersistentAppFrame>{children}</PersistentAppFrame>
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
