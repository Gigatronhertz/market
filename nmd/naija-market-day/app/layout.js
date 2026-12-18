import '../styles/site.css';
import '../styles/app.css';
import '../styles/v1.css';
import { ToastProvider } from '@/components/Toast';

export const metadata = {
  title: 'Naija Market Day',
  description: 'Africa\'s largest bustling market in North America. Markets, vendors, Online Stores and chat with sellers.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,700;12..96,800&family=Figtree:wght@400;500;600;700;800&family=Space+Mono:wght@400;700&display=swap" />
      </head>
      <body>
        <ToastProvider>
          {children}
        </ToastProvider>
      </body>
    </html>
  );
}
