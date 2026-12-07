import type { Metadata } from 'next';
import { Fira_Sans, Fira_Code } from 'next/font/google';
import './globals.css';
import { AuthProvider } from '@/lib/auth-context';
import { ThemeProvider } from '@/lib/theme-context';

const firaSans = Fira_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-sans',
  display: 'swap',
});

const firaCode = Fira_Code({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-mono',
  display: 'swap',
});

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
    <html
      lang="en"
      className={`h-full dark ${firaSans.variable} ${firaCode.variable}`}
      suppressHydrationWarning
    >
      <body
        className="h-full bg-slate-100 text-slate-900 dark:bg-[#0F172A] dark:text-slate-50 antialiased font-sans overflow-x-hidden"
        suppressHydrationWarning
      >
        <ThemeProvider>
          <AuthProvider>{children}</AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
