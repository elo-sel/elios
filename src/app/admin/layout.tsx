import React from 'react';
import AuthGuard from '@/components/AuthGuard';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
    return (
        <AuthGuard allowedRoles={['CEO']}>
            <div className="min-h-screen bg-slate-50 font-sans text-slate-900">
                {children}
            </div>
        </AuthGuard>
    );
}
