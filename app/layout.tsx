import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'مطعم النيل — Nile Restaurant',
  description: 'منيو مطعم النيل مع مساعد ذكي يعمل على حساب الذكاء الاصطناعي الخاص بالزائر',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl">
      <body>{children}</body>
    </html>
  );
}
