import type { Metadata } from 'next';
import { Tajawal } from 'next/font/google';
import './globals.css';
import { Toaster } from 'sonner';

const tajawal = Tajawal({
  subsets: ['arabic'],
  weight: ['300', '400', '500', '700', '800'],
  variable: '--font-arabic',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'صالة الألعاب | Gaming Lounge',
  description: 'أسعار الألعاب، المشروبات والتسالي — احجز وقتك الآن.',
  openGraph: {
    title: 'صالة الألعاب | Gaming Lounge',
    description: 'أسعار الألعاب، المشروبات والتسالي — احجز وقتك الآن.',
    locale: 'ar_SA',
    type: 'website',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl" className={`${tajawal.variable} dark`}>
      <body className="font-arabic bg-bg min-h-screen antialiased">
        {children}
        <Toaster position="top-center" richColors />
      </body>
    </html>
  );
}
