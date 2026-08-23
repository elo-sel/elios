'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useRouter } from 'next/navigation';
import api from '@/services/api';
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
    X,
    LogOut as LogInIcon, // Using LogOut as a placeholder for LogIn if needed, or BoxArrowInRight
    Wifi,
    Clock,
    Users
} from 'lucide-react';

export default function AdminDashboard() {
    const { user, logout } = useAuth();
    const router = useRouter();
    const [activeTab, setActiveTab] = useState<'licencas' | 'visao' | 'monitoramento'>('licencas');
    const [tenants, setTenants] = useState<any[]>([]);
    const [allUsers, setAllUsers] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [editingTenant, setEditingTenant] = useState<any>(null);
    const [renewTenant, setRenewTenant] = useState<any>(null);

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

    const fetchAllUsers = async () => {
        try {
            const response = await api.get('/users');
            setAllUsers(response.data);
        } catch (error) {
            console.error('Erro ao buscar usuários', error);
        }
    };

    useEffect(() => {
        if (activeTab === 'monitoramento') {
            fetchAllUsers();
        }
    }, [activeTab]);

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

    const handleEditTenant = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!editingTenant) return;
        try {
            await api.put(`/tenants/${editingTenant.id}`, {
                empresa: nomeEmpresa,
                cnpj,
                plano,
                status: editingTenant.status
            });
            setEditingTenant(null);
            fetchTenants();
        } catch (err: any) {
            alert('Erro ao atualizar empresa.');
        }
    };

    const handleRenewTenant = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!renewTenant) return;
        try {
            await api.put(`/tenants/${renewTenant.id}`, {
                diasValidade: parseInt(renewTenant.diasValidadeInput || '30', 10)
            });
            setRenewTenant(null);
            fetchTenants();
        } catch (err: any) {
            alert('Erro ao renovar licença.');
        }
    };

    const openEditModal = (tenant: any) => {
        setEditingTenant(tenant);
        setNomeEmpresa(tenant.empresa);
        setCnpj(tenant.cnpj || '');
        setPlano(tenant.plano);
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
                            <p className="text-sm font-semibold">{user?.name || 'Superadmin'}</p>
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
                        className={`flex items-center gap-2 px-6 py-2.5 rounded-full text-sm font-bold transition-all ${activeTab === 'licencas' ? 'bg-white text-blue-600 shadow-sm border border-slate-200' : 'text-slate-500 hover:text-slate-900'
                            }`}
                    >
                        <Building2 className="h-4 w-4" /> Licenças
                    </button>
                    <button
                        onClick={() => setActiveTab('visao')}
                        className={`flex items-center gap-2 px-6 py-2.5 rounded-full text-sm font-bold transition-all ${activeTab === 'visao' ? 'bg-white text-blue-600 shadow-sm border border-slate-200' : 'text-slate-500 hover:text-slate-900'
                            }`}
                    >
                        <LineChart className="h-4 w-4" /> Visão Global
                    </button>
                    <button
                        onClick={() => setActiveTab('monitoramento')}
                        className={`flex items-center gap-2 px-6 py-2.5 rounded-full text-sm font-bold transition-all ${activeTab === 'monitoramento' ? 'bg-white text-blue-600 shadow-sm border border-slate-200' : 'text-slate-500 hover:text-slate-900'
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
                                                    <div className="font-bold text-slate-900 text-sm">{tenant.empresa}</div>
                                                    <div className="text-xs text-slate-500">{tenant.cnpj || '-'}</div>
                                                    <div className="text-xs text-slate-400 mt-0.5">{tenant.email}</div>
                                                </td>
                                                <td className="p-5 text-center">
                                                    <span className="inline-flex items-center justify-center bg-slate-100 text-slate-700 text-xs font-bold px-3 py-1 rounded-full border border-slate-200">
                                                        {tenant.usuariosCount || 0} / {tenant.plano === 'Enterprise' ? '∞' : (tenant.plano === 'Pro' ? 12 : (tenant.plano === 'Start' ? 5 : 2))}
                                                    </span>
                                                </td>
                                                <td className="p-5 text-center">
                                                    <span className={`text-[10px] font-bold px-2.5 py-1 rounded-md uppercase ${tenant.plano === 'START' || tenant.plano === 'Start' ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-600'}`}>
                                                        {tenant.plano}
                                                    </span>
                                                </td>
                                                <td className="p-5 text-center text-xs font-semibold text-slate-700">
                                                    {tenant.validUntil ? new Date(tenant.validUntil).toLocaleDateString('pt-BR') : '—'}
                                                    <div className="text-[10px] text-slate-400 font-normal mt-0.5">{tenant.status}</div>
                                                </td>
                                                <td className="p-5 text-center">
                                                    <span className={`inline-flex items-center text-[10px] font-bold px-2 py-0.5 rounded-full ${tenant.status === 'ATIVO' ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}>
                                                        {tenant.status}
                                                    </span>
                                                </td>
                                                <td className="p-5 text-right pr-6 space-x-2">
                                                    <button onClick={() => setRenewTenant({ ...tenant, diasValidadeInput: '30' })} title="Renovar Licença" className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-md transition-all">
                                                        <UploadCloud className="h-4 w-4" />
                                                    </button>
                                                    <button onClick={() => openEditModal(tenant)} title="Editar Empresa" className="p-1.5 text-slate-400 hover:text-slate-800 hover:bg-slate-100 rounded-md transition-all">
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

                {/* VISÃO GLOBAL */}
                {activeTab === 'visao' && (
                    <div className="space-y-6 animate-in fade-in duration-300">
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
                                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Total de Empresas</p>
                                <p className="text-3xl font-bold text-slate-900">{tenants.length}</p>
                            </div>
                            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
                                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Empresas Ativas</p>
                                <p className="text-3xl font-bold text-emerald-600">{tenants.filter(t => t.status === 'ATIVO').length}</p>
                            </div>
                            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
                                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Bloqueadas</p>
                                <p className="text-3xl font-bold text-red-500">{tenants.filter(t => t.status === 'BLOQUEADO').length}</p>
                            </div>
                            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
                                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Licenças POC</p>
                                <p className="text-3xl font-bold text-blue-600">{tenants.filter(t => t.plano === 'POC').length}</p>
                            </div>
                        </div>
                    </div>
                )}

                {/* MONITORAMENTO */}
                {activeTab === 'monitoramento' && (
                    <div className="space-y-6 animate-in fade-in duration-300">
                        <div className="flex items-center justify-between">
                            <div>
                                <h2 className="text-2xl font-bold text-slate-900">Monitoramento de Acessos</h2>
                                <p className="text-sm text-slate-500 mt-1">Rastreamento de atividade de todos os usuários da plataforma em tempo real.</p>
                            </div>
                            <button
                                onClick={fetchAllUsers}
                                className="bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 px-5 py-2.5 rounded-xl font-bold text-sm flex items-center gap-2 transition-all shadow-sm"
                            >
                                <Activity className="h-4 w-4" /> Atualizar
                            </button>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                            <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 flex flex-col justify-between h-40">
                                <div className="w-10 h-10 bg-purple-100 text-purple-600 rounded-full flex items-center justify-center">
                                    <LogInIcon className="h-5 w-5 rotate-180" />
                                </div>
                                <div>
                                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">TOTAL DE LOGINS</p>
                                    <p className="text-3xl font-bold text-slate-900">{allUsers.reduce((sum, u) => sum + (u.accessCount || 0), 0)}</p>
                                    <p className="text-[10px] text-slate-400 mt-2">{allUsers.filter(u => u.accessCount > 0).length} usuários já acessaram</p>
                                </div>
                            </div>
                            <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 flex flex-col justify-between h-40">
                                <div className="w-10 h-10 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center">
                                    <Wifi className="h-5 w-5" />
                                </div>
                                <div>
                                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">ONLINE AGORA</p>
                                    <p className="text-3xl font-bold text-slate-900">{allUsers.filter(u => u.lastAccess && (new Date().getTime() - new Date(u.lastAccess).getTime() < 5 * 60 * 1000)).length}</p>
                                    <p className="text-[10px] text-slate-400 mt-2">Ativos nos últimos 5 min</p>
                                </div>
                            </div>
                            <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 flex flex-col justify-between h-40">
                                <div className="w-10 h-10 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center">
                                    <Clock className="h-5 w-5" />
                                </div>
                                <div>
                                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">TEMPO TOTAL</p>
                                    <p className="text-3xl font-bold text-slate-900">{Math.floor(allUsers.reduce((sum, u) => sum + (u.totalTimeOnline || 0), 0) / 60)}h</p>
                                    <p className="text-[10px] text-slate-400 mt-2">{allUsers.reduce((sum, u) => sum + (u.totalTimeOnline || 0), 0)} minutos acumulados</p>
                                </div>
                            </div>
                            <div className="bg-[#1a1c2e] p-6 rounded-3xl shadow-lg border border-slate-800 flex flex-col justify-between h-40">
                                <div className="w-10 h-10 bg-slate-800 text-slate-300 rounded-full flex items-center justify-center">
                                    <Users className="h-5 w-5" />
                                </div>
                                <div>
                                    <p className="text-[10px] font-bold text-blue-400 uppercase tracking-wider mb-1">TOTAL DE USUÁRIOS</p>
                                    <p className="text-3xl font-bold text-white">{allUsers.length}</p>
                                    <p className="text-[10px] text-slate-400 mt-2">Em {new Set(allUsers.map(u => u.tenantId).filter(Boolean)).size} empresas</p>
                                </div>
                            </div>
                        </div>

                        <div className="bg-white border border-slate-100 rounded-3xl shadow-sm overflow-hidden p-6 mt-4">
                            <div className="flex items-center justify-between mb-6">
                                <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                                    <Activity className="h-5 w-5 text-purple-600" /> Registro de Usuários
                                </h3>
                                <div className="relative w-72">
                                    <span className="absolute inset-y-0 left-0 flex items-center pl-4 text-slate-400">
                                        <Search className="h-4 w-4" />
                                    </span>
                                    <input
                                        type="text"
                                        placeholder="Buscar por nome ou empresa..."
                                        className="w-full pl-11 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-2xl text-sm focus:outline-none focus:border-blue-500 shadow-sm transition-colors"
                                    />
                                </div>
                            </div>

                            <div className="overflow-x-auto">
                                <table className="w-full text-left">
                                    <thead>
                                        <tr className="border-b border-slate-100 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                                            <th className="pb-4">Usuário</th>
                                            <th className="pb-4">Empresa</th>
                                            <th className="pb-4 text-center">Nível</th>
                                            <th className="pb-4 text-center">Último Acesso</th>
                                            <th className="pb-4 text-center">Logins</th>
                                            <th className="pb-4 text-center">Tempo Online</th>
                                            <th className="pb-4 text-right">Status</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-50">
                                        {allUsers.length === 0 ? (
                                            <tr>
                                                <td colSpan={7} className="py-8 text-center text-slate-400 text-sm">Nenhum usuário encontrado.</td>
                                            </tr>
                                        ) : (
                                            allUsers.map(u => {
                                                const t = tenants.find(t => t.id === u.tenantId);
                                                const empresaNome = t ? t.empresa : '-';

                                                let status = 'SEM ACESSO';
                                                let statusClass = 'text-slate-400';
                                                if (u.lastAccess) {
                                                    const isOnline = new Date().getTime() - new Date(u.lastAccess).getTime() < 5 * 60 * 1000;
                                                    status = isOnline ? 'ONLINE' : 'OFFLINE';
                                                    statusClass = isOnline ? 'text-emerald-500' : 'text-slate-400';
                                                }

                                                let timeStr = '-';
                                                if (u.totalTimeOnline) {
                                                    const h = Math.floor(u.totalTimeOnline / 60);
                                                    const m = u.totalTimeOnline % 60;
                                                    timeStr = `${h}h ${m}m`;
                                                }

                                                let dateStr = 'Nunca';
                                                if (u.lastAccess) {
                                                    const d = new Date(u.lastAccess);
                                                    dateStr = `${d.getDate().toString().padStart(2, '0')}/${(d.getMonth() + 1).toString().padStart(2, '0')}, ${d.getHours().toString().padStart(2, '0')}:${d.getMinutes().toString().padStart(2, '0')}`;
                                                }

                                                return (
                                                    <tr key={u.id} className="hover:bg-slate-50/50 transition-colors">
                                                        <td className="py-4">
                                                            <div className="font-bold text-slate-900 text-sm">{u.name}</div>
                                                            <div className="text-[10px] text-slate-400 mt-0.5">{u.email}</div>
                                                        </td>
                                                        <td className="py-4">
                                                            <span className="inline-flex items-center justify-center bg-slate-100 text-slate-600 text-[10px] font-bold px-3 py-1 rounded-full">
                                                                {empresaNome}
                                                            </span>
                                                        </td>
                                                        <td className="py-4 text-center">
                                                            <span className="text-[9px] font-bold text-purple-600 bg-purple-50 px-2.5 py-1 rounded-md uppercase">
                                                                {u.role.replace('_', ' ')}
                                                            </span>
                                                        </td>
                                                        <td className="py-4 text-center text-xs text-slate-600 font-medium">
                                                            {dateStr}
                                                        </td>
                                                        <td className="py-4 text-center text-xs font-bold text-slate-900">
                                                            {u.accessCount ? `${u.accessCount}x` : '-'}
                                                        </td>
                                                        <td className="py-4 text-center text-xs text-slate-600">
                                                            {timeStr}
                                                        </td>
                                                        <td className={`py-4 text-right text-[9px] font-bold uppercase tracking-wider ${statusClass}`}>
                                                            {status}
                                                        </td>
                                                    </tr>
                                                );
                                            })
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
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

            {/* MODAL EDITAR EMPRESA */}
            {editingTenant && (
                <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl w-full max-w-md shadow-xl animate-in zoom-in-95 duration-200">
                        <div className="flex items-center justify-between p-5 border-b border-slate-100">
                            <h3 className="font-bold text-slate-900">Editar Empresa</h3>
                            <button onClick={() => setEditingTenant(null)} className="text-slate-400 hover:text-slate-600 p-1">
                                <X className="h-5 w-5" />
                            </button>
                        </div>
                        <form onSubmit={handleEditTenant} className="p-5 space-y-4">
                            <div className="space-y-1.5">
                                <label className="text-xs font-bold uppercase text-slate-500">Nome da Empresa</label>
                                <input required value={nomeEmpresa} onChange={e => setNomeEmpresa(e.target.value)} type="text" className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm bg-slate-50 focus:bg-white focus:outline-none focus:border-blue-500" />
                            </div>
                            <div className="space-y-1.5">
                                <label className="text-xs font-bold uppercase text-slate-500">CNPJ</label>
                                <input required value={cnpj} onChange={e => setCnpj(e.target.value)} type="text" className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm bg-slate-50 focus:bg-white focus:outline-none focus:border-blue-500" />
                            </div>
                            <div className="space-y-1.5">
                                <label className="text-xs font-bold uppercase text-slate-500">Plano</label>
                                <select required value={plano} onChange={e => setPlano(e.target.value)} className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm bg-slate-50 focus:bg-white focus:outline-none focus:border-blue-500">
                                    <option value="POC">POC</option>
                                    <option value="Start">Start</option>
                                    <option value="Pro">Pro</option>
                                    <option value="Enterprise">Enterprise</option>
                                </select>
                            </div>
                            <div className="space-y-1.5">
                                <label className="text-xs font-bold uppercase text-slate-500">Status</label>
                                <select required value={editingTenant.status} onChange={e => setEditingTenant({ ...editingTenant, status: e.target.value })} className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm bg-slate-50 focus:bg-white focus:outline-none focus:border-blue-500">
                                    <option value="ATIVO">Ativo</option>
                                    <option value="BLOQUEADO">Bloqueado</option>
                                </select>
                            </div>
                            <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-xl mt-2 transition-colors">
                                Salvar Alterações
                            </button>
                        </form>
                    </div>
                </div>
            )}

            {/* MODAL RENOVAR LICENÇA */}
            {renewTenant && (
                <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl w-full max-w-sm shadow-xl animate-in zoom-in-95 duration-200">
                        <div className="flex items-center justify-between p-5 border-b border-slate-100">
                            <h3 className="font-bold text-slate-900">Renovar Licença</h3>
                            <button onClick={() => setRenewTenant(null)} className="text-slate-400 hover:text-slate-600 p-1">
                                <X className="h-5 w-5" />
                            </button>
                        </div>
                        <form onSubmit={handleRenewTenant} className="p-5 space-y-4">
                            <div className="space-y-1.5">
                                <label className="text-xs font-bold uppercase text-slate-500">Dias de Validade (Adicional)</label>
                                <select required value={renewTenant.diasValidadeInput} onChange={e => setRenewTenant({ ...renewTenant, diasValidadeInput: e.target.value })} className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm bg-slate-50 focus:bg-white focus:outline-none focus:border-blue-500">
                                    <option value="15">15 Dias (Extensão POC)</option>
                                    <option value="30">30 Dias (Mensal)</option>
                                    <option value="90">90 Dias (Trimestral)</option>
                                    <option value="180">180 Dias (Semestral)</option>
                                    <option value="365">365 Dias (Anual)</option>
                                </select>
                            </div>
                            <p className="text-xs text-slate-500 bg-slate-50 p-3 rounded-lg border border-slate-100">
                                A validade da empresa <strong>{renewTenant.empresa}</strong> será recalculada a partir da data de hoje.
                            </p>
                            <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-xl mt-2 transition-colors">
                                Confirmar Renovação
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
