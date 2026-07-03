import './globals.css';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Conectar WhatsApp',
  description: 'Conecte seu WhatsApp à automação',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
