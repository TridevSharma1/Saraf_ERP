import { ErpProvider } from '@/contexts/ErpContext';
import '@/styles/theme.css';

export const metadata = {
  title: 'Saraf Academy Research ERP — Academic Publication Management',
  description:
    'Enterprise Academic Research Paper & Thesis Publication ERP built with Next.js 15',
  icons: {
    icon: '/favicon.svg'
  }
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="bg-[#F8FAFC] text-[#1E293B] antialiased">
        <ErpProvider>{children}</ErpProvider>
      </body>
    </html>
  );
}
