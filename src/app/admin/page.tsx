'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useRouter } from 'next/navigation';
import api from '@/services/api';
import AuthGuard from '@/components/AuthGuard';
import {
    Globe,
    LogOut,
    Building2,
    Activity,
    LineChart,
    Plus,
    Search,
    Edit2,
    UploadCloud,
    X
} from 'lucide-react';

export default function AdminDashboard() {
    const { user, logout } = useAuth();
    const router = useRouter();
    const [activeTab, setActiveTab] = useState<'licencas' | 'visao' | 'monitoramento'>('licencas');
    const [tenants, setTenants] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);

    const [nomeEmpresa, setNomeEmpresa] = useState('');
    const [cnpj, setCnpj] = useState('');
    const [email, setEmail] = useState('');
    const [plano, setPlano] = useState('Start');

    useEffect(() => {
        fetchTenants();
    }, []);

    const fetchTenants = async () => {
        try {
            setLoading(true);
            const response = await api.get('/tenants');
            setTenants(response.data);
        } catch (error) {
            console.error('Erro ao buscar tenants', error);
        } finally {
            setLoading(false);
        }
    };

    const handleLogout = () => {
        logout();
        router.push('/auth/login');
    };

    const handleCreateTenant = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await api.post('/tenants', {
                empresa: nomeEmpresa,
                cnpj,
                email,
                plano,
                status: 'ATIVO'
            });
            setShowModal(false);
            setNomeEmpresa(''); setCnpj(''); setEmail(''); setPlano('Start');
            fetchTenants();
        } catch (err: any) {
            alert(err.response?.data?.error || 'Erro ao criar empresa.');
        }
    };

    return (
        <div className="flex flex-col min-h-screen">
            {/* HEADER DARK */}
            <header className="bg-[#1a1c2e] text-white border-b border-slate-800">
                <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
                            <Globe className="h-5 w-5 text-white" />
                        </div>
                        <div>
                            <h1 className="font-bold text-sm tracking-wide">CENTRAL ADMINISTRATIVA</h1>
                            <p className="text-[10px] text-slate-400">White-Label Management</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-4">
                        <div className="text-right hidden sm:block">
                            <p className="text-sm font-semibold">{user?.displayName || 'Superadmin'}</p>
                            <p className="text-xs text-slate-400">{user?.email}</p>
                        </div>
                        <button onClick={handleLogout} className="p-2 hover:bg-slate-800 rounded-lg transition-colors text-slate-400 hover:text-white">
                            <LogOut className="h-5 w-5" />
                        </button>
                    </div>
                </div>
            </header>

            {/* NAV TABS */}
            <div className="bg-slate-50 border-b border-slate-200">
                <div className="max-w-3xl mx-auto flex justify-center gap-4 py-4">
                    <button
                        onClick={() => setActiveTab('licencas')}
                        className={`flex items-center gap-2 px-6 py-2.5 rounded-full text-sm font-bold transition-all ${
                            activeTab === 'licencas' ? 'bg-white text-blue-600 shadow-sm border border-slate-200' : 'text-slate-500 hover:text-slate-900'
                        }`}
                    >
                        <Building2 className="h-4 w-4" /> Licenças
                    </button>
                    <button
                        onClick={() => setActiveTab('visao')}
                        className={`flex items-center gap-2 px-6 py-2.5 rounded-full text-sm font-bold transition-all ${
                            activeTab === 'visao' ? 'bg-white text-blue-600 shadow-sm border border-slate-200' : 'text-slate-500 hover:text-slate-900'
                        }`}
                    >
                        <LineChart className="h-4 w-4" /> Visão Global
                    </button>
                    <button
                        onClick={() => setActiveTab('monitoramento')}
                        className={`flex items-center gap-2 px-6 py-2.5 rounded-full text-sm font-bold transition-all ${
                            activeTab === 'monitoramento' ? 'bg-white text-blue-600 shadow-sm border border-slate-200' : 'text-slate-500 hover:text-slate-900'
                        }`}
                    >
                        <Activity className="h-4 w-4" /> Monitoramento
                    </button>
                </div>
            </div>

            {/* MAIN CONTENT */}
            <main className="flex-1 max-w-5xl mx-auto w-full p-8">
                {activeTab === 'licencas' && (
                    <div className="space-y-6 animate-in fade-in duration-300">
                        
                        <div className="flex items-center justify-between">
                            <div>
                                <h2 className="text-2xl font-bold text-slate-900">Portfólio White-Label</h2>
                                <p className="text-sm text-slate-500 mt-1">Controle as empresas, usuários e validade dos contratos.</p>
                            </div>
                            <button
                                onClick={() => setShowModal(true)}
                                className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-xl font-bold text-sm flex items-center gap-2 transition-all shadow-sm"
                            >
                                <Plus className="h-4 w-4" /> Adicionar Empresa
                            </button>
                        </div>

                        <div className="relative">
                            <span className="absolute inset-y-0 left-0 flex items-center pl-4 text-slate-400">
                                <Search className="h-5 w-5" />
                            </span>
                            <input
                                type="text"
                                placeholder="Buscar por nome da empresa ou CNPJ..."
                                className="w-full pl-11 pr-4 py-3.5 bg-white border border-slate-200 rounded-2xl text-sm focus:outline-none focus:border-blue-500 shadow-sm transition-colors"
                            />
                        </div>

                        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
                            <table className="w-full text-left">
                                <thead>
                                    <tr className="border-b border-slate-100 text-xs font-bold text-slate-400 uppercase tracking-wider">
                                        <th className="p-5">Empresa / Contato</th>
                                        <th className="p-5 text-center">Usuários</th>
                                        <th className="p-5 text-center">Plano</th>
                                        <th className="p-5 text-center">Validade</th>
                                        <th className="p-5 text-center">Status</th>
                                        <th className="p-5 text-right pr-6">Ações</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {loading ? (
                                        <tr>
                                            <td colSpan={6} className="p-8 text-center text-slate-400">Carregando licenças...</td>
                                        </tr>
                                    ) : tenants.length === 0 ? (
                                        <tr>
                                            <td colSpan={6} className="p-8 text-center text-slate-400">Nenhuma empresa cadastrada.</td>
                                        </tr>
                                    ) : (
                                        tenants.map(tenant => (
                                            <tr key={tenant.id} className="hover:bg-slate-50 transition-colors">
                                                <td className="p-5">
                                                    <div className="font-bold text-slate-900 text-sm">{tenant.nomeEmpresa}</div>
                                                    <div className="text-xs text-slate-500">{tenant.cnpj}</div>
                                                    <div className="text-xs text-slate-400 mt-0.5">{tenant.contatoEmail}</div>
                                                </td>
                                                <td className="p-5 text-center">
                                                    <span className="inline-flex items-center justify-center bg-slate-100 text-slate-700 text-xs font-bold px-3 py-1 rounded-full border border-slate-200">
                                                        {tenant.usuariosAtivos}/{tenant.limiteUsuarios}
                                                    </span>
                                                </td>
                                                <td className="p-5 text-center">
                                                    <span className={`text-[10px] font-bold px-2.5 py-1 rounded-md uppercase ${tenant.plano === 'START' ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-600'}`}>
                                                        {tenant.plano}
                                                    </span>
                                                </td>
                                                <td className="p-5 text-center text-xs font-semibold text-slate-700">
                                                    {new Date(tenant.dataValidade).toLocaleDateString('pt-BR')}
                                                    <div className="text-[10px] text-slate-400 font-normal mt-0.5">{tenant.status}</div>
                                                </td>
                                                <td className="p-5 text-center">
                                                    <span className={`inline-flex items-center text-[10px] font-bold px-2 py-0.5 rounded-full ${tenant.status === 'ATIVO' ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}>
                                                        {tenant.status}
                                                    </span>
                                                </td>
                                                <td className="p-5 text-right pr-6 space-x-2">
                                                    <button className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-md transition-all">
                                                        <UploadCloud className="h-4 w-4" />
                                                    </button>
                                                    <button className="p-1.5 text-slate-400 hover:text-slate-800 hover:bg-slate-100 rounded-md transition-all">
                                                        <Edit2 className="h-4 w-4" />
                                                    </button>
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}
                
                {/* Outras abas ficariam aqui */}
                {activeTab !== 'licencas' && (
                    <div className="text-center py-20 text-slate-400 animate-in fade-in">
                        Módulo em construção...
                    </div>
                )}
            </main>

            {/* MODAL CRIAR EMPRESA */}
            {showModal && (
                <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl w-full max-w-md shadow-xl animate-in zoom-in-95 duration-200">
                        <div className="flex items-center justify-between p-5 border-b border-slate-100">
                            <h3 className="font-bold text-slate-900">Nova Licença</h3>
                            <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-600 p-1">
                                <X className="h-5 w-5" />
                            </button>
                        </div>
                        <form onSubmit={handleCreateTenant} className="p-5 space-y-4">
                            <div className="space-y-1.5">
                                <label className="text-xs font-bold uppercase text-slate-500">Nome da Empresa</label>
                                <input required value={nomeEmpresa} onChange={e => setNomeEmpresa(e.target.value)} type="text" className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm bg-slate-50 focus:bg-white focus:outline-none focus:border-blue-500" />
                            </div>
                            <div className="space-y-1.5">
                                <label className="text-xs font-bold uppercase text-slate-500">CNPJ</label>
                                <input required value={cnpj} onChange={e => setCnpj(e.target.value)} type="text" className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm bg-slate-50 focus:bg-white focus:outline-none focus:border-blue-500" />
                            </div>
                            <div className="space-y-1.5">
                                <label className="text-xs font-bold uppercase text-slate-500">E-mail do Proprietário</label>
                                <input required value={email} onChange={e => setEmail(e.target.value)} type="email" className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm bg-slate-50 focus:bg-white focus:outline-none focus:border-blue-500" />
                            </div>
                            <div className="space-y-1.5">
                                <label className="text-xs font-bold uppercase text-slate-500">Plano</label>
                                <select required value={plano} onChange={e => setPlano(e.target.value)} className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm bg-slate-50 focus:bg-white focus:outline-none focus:border-blue-500">
                                    <option value="POC">POC (15 dias)</option>
                                    <option value="Start">Start (5 Usuários)</option>
                                    <option value="Pro">Pro (12 Usuários)</option>
                                    <option value="Enterprise">Enterprise (Ilimitado)</option>
                                </select>
                            </div>
                            <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-xl mt-2 transition-colors">
                                Salvar e Provisionar
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
