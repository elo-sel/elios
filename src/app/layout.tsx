import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

import type { Metadata } from 'next';
import './globals.css';
import { AuthProvider } from '@/contexts/AuthContext';

export const metadata: Metadata = {
    title: 'MaintenaSaaS',
    description: 'Gestão inteligente de ordens de serviço',
};

export default function RootLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <html lang="pt-BR">
            <body className="antialiased bg-slate-50 text-slate-900">
                <AuthProvider>
                    {children}
                </AuthProvider>
            </body>
        </html>
    );
}
