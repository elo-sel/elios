'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';

interface AuthGuardProps {
    children: React.ReactNode;
    allowedRoles: string[];
}

export default function AuthGuard({ children, allowedRoles }: AuthGuardProps) {
    const { user, loading } = useAuth();
    const router = useRouter();

    useEffect(() => {
        if (!loading) {
            if (!user) {
                router.replace('/auth/login');
            } else if (!allowedRoles.includes(user.role)) {
                // Usuário autenticado mas sem permissão para esta rota
                router.replace('/auth/login');
            }
        }
    }, [user, loading, allowedRoles, router]);

    if (loading || !user || !allowedRoles.includes(user.role)) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-slate-50">
                <div className="flex flex-col items-center gap-3 text-slate-400">
                    <div className="w-8 h-8 border-2 border-slate-300 border-t-slate-600 rounded-full animate-spin" />
                    <span className="text-sm font-medium">Verificando sessão...</span>
                </div>
            </div>
        );
    }

    return <>{children}</>;
}
