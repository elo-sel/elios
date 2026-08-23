'use client';

import React, { useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import InstallPrompt from '@/components/InstallPrompt';
import {
    LayoutDashboard,
    ClipboardList,
    Store,
    Users,
    BarChart3,
    PocketKnife,
    LogOut,
    Menu,
    X,
    ChevronLeft,
    Download
} from 'lucide-react';

interface DashboardLayoutProps {
    children: React.ReactNode;
    title: string;
    showBackButton?: boolean;
}

export default function DashboardLayout({ children, title, showBackButton = false }: DashboardLayoutProps) {
    const { user, logout } = useAuth();
    const router = useRouter();
    const pathname = usePathname();
    const [sidebarOpen, setSidebarOpen] = useState(false);

    const handleLogout = () => {
        logout();
        router.push('/auth/login');
    };

    const handleInstall = async () => {
        const promptEvent = (window as any).deferredPrompt;
        if (promptEvent) {
            promptEvent.prompt();
            const { outcome } = await promptEvent.userChoice;
            if (outcome === 'accepted') {
                (window as any).deferredPrompt = null;
            }
        } else {
            alert("O aplicativo já está instalado ou seu navegador não suporta a instalação.");
        }
    };

    const allNavItems = [
        { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard, roles: ['PROPRIETARIO', 'GERENTE_UNIDADE'] },
        { name: 'Fila de Manutenção', path: '/dashboard/manutencao', icon: LayoutDashboard, roles: ['TECNICO', 'AUXILIAR'] },
        { name: 'Novo Chamado', path: '/dashboard/chamados/novo', icon: ClipboardList, roles: ['PROPRIETARIO', 'GERENTE_UNIDADE'] },
        { name: 'Unidades', path: '/dashboard/unidades', icon: Store, roles: ['PROPRIETARIO'] },
        { name: 'Equipe Técnica', path: '/dashboard/equipe', icon: Users, roles: ['PROPRIETARIO', 'GERENTE_UNIDADE'] },
        { name: 'Relatórios', path: '/dashboard/relatorios', icon: BarChart3, roles: ['PROPRIETARIO'] },
    ];

    const navItems = allNavItems.filter(item => item.roles.includes(user?.role || ''));

    return (
        <div className="flex h-screen bg-slate-50 font-sans text-slate-800 overflow-hidden">

            {/* OVERLAY MOBILE */}
            {sidebarOpen && (
                <div
                    className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-40 md:hidden"
                    onClick={() => setSidebarOpen(false)}
                />
            )}

            {/* BARRA LATERAL (SIDEBAR) */}
            <aside className={`fixed inset-y-0 left-0 z-50 w-64 bg-slate-900 text-white flex flex-col justify-between p-4 transform transition-transform duration-300 md:relative md:translate-x-0 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
                <div>
                    <div className="flex items-center justify-between px-2 py-4 mb-6 border-b border-slate-800">
                        <div className="flex items-center gap-2">
                            <PocketKnife className="h-6 w-6 text-amber-500" />
                            <span className="font-bold text-lg tracking-wide">ELIOS</span>
                        </div>
                        {/* FECHAR SIDEBAR (MOBILE) */}
                        <button className="md:hidden text-slate-400 hover:text-white" onClick={() => setSidebarOpen(false)}>
                            <X className="h-6 w-6" />
                        </button>
                    </div>
                    <nav className="space-y-1">
                        {navItems.map((item) => {
                            const isActive = pathname === item.path || (pathname.startsWith(item.path) && item.path !== '/dashboard');
                            return (
                                <button
                                    key={item.name}
                                    className={`flex items-center gap-3 w-full px-3 py-2.5 rounded-lg font-medium text-sm transition-all ${isActive
                                            ? 'bg-slate-800 text-amber-400'
                                            : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                                        }`}
                                    onClick={() => {
                                        router.push(item.path);
                                        setSidebarOpen(false);
                                    }}
                                >
                                    <item.icon className="h-4 w-4" /> {item.name}
                                </button>
                            )
                        })}
                    </nav>
                </div>
                <div className="space-y-4">
                    <button onClick={handleInstall} className="flex items-center gap-3 w-full px-3 py-2.5 rounded-lg font-medium text-sm text-slate-400 hover:bg-slate-800 hover:text-amber-400 transition-all">
                        <Download className="h-4 w-4" /> Instalar App
                    </button>
                    <div className="text-xs text-slate-500 px-2 border-t border-slate-800 pt-4 flex justify-between items-center">
                        <span className="truncate max-w-[150px]">{user?.tenantId ? 'Ambiente do Proprietário' : 'Gestão'}</span>
                        <button onClick={handleLogout} className="hover:text-white transition-colors p-1" title="Sair">
                            <LogOut className="h-4 w-4" />
                        </button>
                    </div>
                </div>
            </aside>

            {/* CONTEÚDO PRINCIPAL */}
            <main className="flex-1 flex flex-col h-screen overflow-hidden">
                {/* CABEÇALHO */}
                <header className="bg-white border-b border-slate-200 h-16 flex items-center justify-between px-4 md:px-8 shrink-0">
                    <div className="flex items-center gap-3">
                        <button className="md:hidden p-1.5 -ml-2 text-slate-600 hover:bg-slate-100 rounded-md" onClick={() => setSidebarOpen(true)}>
                            <Menu className="h-6 w-6" />
                        </button>
                        {showBackButton && (
                            <button onClick={() => router.back()} className="hidden md:flex p-1.5 -ml-2 mr-2 text-slate-400 hover:text-slate-800 hover:bg-slate-100 rounded-md transition-colors">
                                <ChevronLeft className="h-5 w-5" />
                            </button>
                        )}
                        <h1 className="text-lg md:text-xl font-bold text-slate-900 truncate">{title}</h1>
                    </div>
                    <div className="flex items-center gap-3 shrink-0" suppressHydrationWarning>
                        <div className="hidden md:flex flex-col items-end" suppressHydrationWarning>
                            <span className="text-sm font-bold text-slate-700 leading-tight" suppressHydrationWarning>{user?.name || 'Usuário'}</span>
                            <span className="text-xs font-medium text-slate-400 leading-tight" suppressHydrationWarning>{user?.role}</span>
                        </div>
                        <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-between overflow-hidden shadow-sm border border-slate-200" suppressHydrationWarning>
                            <div className="w-full h-full bg-amber-500 flex items-center justify-center text-white font-bold text-sm" suppressHydrationWarning>
                                {user?.name?.charAt(0) || 'U'}
                            </div>
                        </div>
                    </div>
                </header>

                {/* ÁREA ROLÁVEL */}
                <div className="flex-1 overflow-y-auto p-4 md:p-8">
                    <div className="max-w-7xl w-full mx-auto space-y-6">
                        {children}
                    </div>
                </div>
            </main>
            <InstallPrompt />
        </div>
    );
}
