import type { Metadata, Viewport } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import Script from 'next/script';
import './globals.css';
import { AuthProvider } from '@/contexts/AuthContext';

export const metadata: Metadata = {
    title: 'ELIOS - Gestão Operacional',
    description: 'Gestão inteligente de ordens de serviço',
    manifest: '/manifest.webmanifest',
};

export const viewport: Viewport = {
    themeColor: '#0f172a',
};

export default function RootLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <html lang="pt-BR">
            <head>
                <meta name="apple-mobile-web-app-capable" content="yes" />
                <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
                <link rel="manifest" href="/manifest.webmanifest" />
            </head>
            <body className="antialiased bg-slate-50 text-slate-900">
                <AuthProvider>
                    {children}
                </AuthProvider>
                <Script
                    id="sw-register"
                    strategy="afterInteractive"
                    dangerouslySetInnerHTML={{
                        __html: `if ('serviceWorker' in navigator) window.addEventListener('load', () => navigator.serviceWorker.register('/sw.js'));`,
                    }}
                />
            </body>
        </html>
    );
}
