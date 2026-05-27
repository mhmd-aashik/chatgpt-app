import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import { Providers } from '@/providers';
import './globals.css';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'AI Chat - Powered by Gemini',
  description: 'A production-ready AI chat application built with Next.js and Gemini AI',
  keywords: ['AI', 'chat', 'Gemini', 'Next.js', 'NestJS'],
};

/**
 * Root Layout
 * Wraps the entire application with providers and base styling
 */
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.className} antialiased`}>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
