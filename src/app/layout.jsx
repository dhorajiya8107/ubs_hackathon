import { Mulish } from 'next/font/google';
import './globals.css';
import { Toaster } from '@/components/ui';
import SessionGuard from '@/components/SessionGuard';

const mulish = Mulish({
  variable: '--font-mulish',
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800', '900'],
});

export const metadata = {
  title: 'Super Titians · Impl. & Support',
  description: 'Automated employee data import — detect the source, map the columns, fix the rows.',
};

export default function RootLayout({ children }) {
  return (
    // suppressHydrationWarning: browser extensions inject attributes onto <html>
    // and <body> before React hydrates (data-locator-*, grammar checkers, theme
    // switchers). The mismatch is in the extension's markup, not ours, and there
    // is no way to account for it server-side.
    <html lang="en" className={`${mulish.variable} h-full antialiased`} suppressHydrationWarning>
      <body className="min-h-full flex flex-col" suppressHydrationWarning>
        <SessionGuard>{children}</SessionGuard>
        <Toaster />
      </body>
    </html>
  );
}
