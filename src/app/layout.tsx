import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'KCI Forming Electric — Drive Amplifier (DA ESO) Analytics',
  description:
    'Jakarta Plant Forming Electric Drive Amplifier obsolescence audit, repair vs. upgrade cost benchmark, spare parts buffer, and phased migration simulator.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
