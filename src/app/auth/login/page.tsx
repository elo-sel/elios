'use client';

import React, { useState } from 'react';
import {
    PocketKnife,
    Mail,
    Lock,
    Eye,
    EyeOff,
    AlertCircle,
    ArrowRight
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import api from '@/services/api';
import { useAuth } from '@/contexts/AuthContext';

export default function TelaLogin() {
    const router = useRouter();
    const { login } = useAuth();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const [carregando, setCarregando] = useState(false);

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setCarregando(true);

        try {
            // POST para o nosso próprio endpoint de login no backend
            const response = await api.post('/login', { email, password });
            const userData = response.data;

            // Persiste no contexto (e localStorage via AuthContext)
            login(userData);

            // Redireciona de acordo com a role
            const role = userData.role;
            if (role === 'CEO') {
                router.push('/admin');
            } else if (role === 'PROPRIETARIO') {
                router.push('/dashboard');
            } else if (role === 'GERENTE_UNIDADE') {
                router.push('/dashboard/chamados/novo');
            } else if (role === 'TECNICO' || role === 'AUXILIAR') {
                router.push('/dashboard/manutencao');
            } else {
                setError('Acesso negado: Perfil não reconhecido.');
            }
        } catch (err: any) {
            if (!err.response) {
                setError('Não foi possível conectar ao servidor da API. Tente novamente em instantes.');
            } else {
                setError(err.response?.data?.error || 'Falha ao autenticar. Verifique suas credenciais.');
            }
        } finally {
            setCarregando(false);
        }
    };

    return (
        <div className="min-h-screen bg-green-100 font-sans flex flex-col justify-center items-center p-4">

            <div className="bg-slate-100 p-8 rounded-2xl border border-slate-200 shadow-sm max-w-md w-full space-y-6">

                <div className="text-center space-y-2">
                    <div className="w-12 h-12 bg-green-200 text-amber-500 rounded-xl flex items-center justify-center mx-auto shadow-sm">
                        <PocketKnife className="h-6 w-6" />
                    </div>
                    <div>
                        <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Acesse sua conta</h2>
                        <p className="text-sm text-slate-400 mt-1">ELIOS • Inteligência Operacional</p>
                    </div>
                </div>

                {error && (
                    <div className="bg-red-50 border border-red-100 text-red-700 p-3.5 rounded-xl text-xs font-semibold flex items-center gap-2 animate-in fade-in duration-200">
                        <AlertCircle className="h-4 w-4 shrink-0" />
                        <span>{error}</span>
                    </div>
                )}

                <form onSubmit={handleLogin} className="space-y-4">

                    <div className="space-y-1.5">
                        <label className="text-xs font-bold uppercase tracking-wider text-slate-400">E-mail</label>
                        <div className="relative">
                            <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400 pointer-events-none">
                                <Mail className="h-4 w-4" />
                            </span>
                            <input
                                type="email"
                                required
                                disabled={carregando}
                                placeholder="nome@empresa.com"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="w-full border border-slate-200 rounded-xl pl-10 pr-4 py-3 bg-slate-50 text-slate-800 text-sm placeholder:text-slate-400 focus:outline-none focus:border-slate-400 focus:bg-white transition-all"
                            />
                        </div>
                    </div>

                    <div className="space-y-1.5">
                        <div className="flex items-center justify-between">
                            <label className="text-xs font-bold uppercase tracking-wider text-slate-400">Senha</label>
                        </div>
                        <div className="relative">
                            <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400 pointer-events-none">
                                <Lock className="h-4 w-4" />
                            </span>
                            <input
                                type={showPassword ? 'text' : 'password'}
                                required
                                disabled={carregando}
                                placeholder="••••••••"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="w-full border border-slate-200 rounded-xl pl-10 pr-10 py-3 bg-slate-50 text-slate-800 text-sm placeholder:text-slate-400 focus:outline-none focus:border-slate-400 focus:bg-white transition-all"
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                className="absolute inset-y-0 right-0 flex items-center pr-3 text-slate-400 hover:text-slate-600 transition-colors"
                            >
                                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                            </button>
                        </div>
                    </div>

                    <div className="pt-2">
                        <button
                            type="submit"
                            disabled={carregando || !email || !password}
                            className={`w-full font-bold text-sm py-3.5 rounded-xl text-center shadow-sm transition-all flex items-center justify-center gap-2 ${(carregando || !email || !password)
                                ? 'bg-green-200 text-slate-400 cursor-not-allowed shadow-none'
                                : 'bg-green-500 text-white active:scale-[0.98] hover:bg-green-600'
                                }`}
                        >
                            {carregando ? (
                                <span className="inline-block animate-spin rounded-full h-4 w-4 border-2 border-slate-400 border-t-white" />
                            ) : (
                                <>Entrar no Painel <ArrowRight className="h-4 w-4" /></>
                            )}
                        </button>
                    </div>

                </form>
            </div>

            <footer className="text-center mt-6 text-xs text-slate-400">
                Proteção de dados em conformidade com as diretrizes da organização.
            </footer>

        </div>
    );
}