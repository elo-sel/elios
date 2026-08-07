'use client';

import React, { useState, useEffect } from 'react';
import api from '@/services/api';
import AuthGuard from '@/components/AuthGuard';
import DashboardLayout from '@/components/DashboardLayout';
import { AlertCircle, CheckCircle2, Clock, ChevronRight } from 'lucide-react';

export default function DashboardProprietario() {
    const [chamados, setChamados] = useState<any[]>([]);
    const [unidades, setUnidades] = useState<any[]>([]);
    const [filtro, setFiltro] = useState('Todos');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                // Busca unidades e ordens em paralelo
                const [ordersRes, unitsRes] = await Promise.all([
                    api.get('/orders'),
                    api.get('/units')
                ]);
                setChamados(ordersRes.data);
                setUnidades(unitsRes.data);
            } catch (error) {
                console.error("Erro ao carregar dados do dashboard", error);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    const chamadosFiltrados = filtro === 'Todos'
        ? chamados
        : chamados.filter(c => c.unidade?.toLowerCase().includes(filtro.toLowerCase()));

    const countAbertos = chamados.filter(c => c.status === 'ABERTO').length;
    const countAndamento = chamados.filter(c => c.status === 'EM_ANDAMENTO').length;
    const countFinalizados = chamados.filter(c => c.status === 'FINALIZADO').length;

    return (
        <AuthGuard allowedRoles={['PROPRIETARIO', 'GERENTE_UNIDADE']}>
            <DashboardLayout title="Visão Geral de Manutenção">
                
                {/* MATRIZ DE CARDS INFORMATIVOS */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                    <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium text-slate-500 uppercase tracking-wider">Abertos</p>
                            <h3 className="text-3xl font-bold text-slate-900 mt-1">{countAbertos}</h3>
                        </div>
                        <div className="p-3 rounded-lg bg-red-50 text-red-600">
                            <AlertCircle className="h-6 w-6" />
                        </div>
                    </div>

                    <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium text-slate-500 uppercase tracking-wider">Em Andamento</p>
                            <h3 className="text-3xl font-bold text-slate-900 mt-1">{countAndamento}</h3>
                        </div>
                        <div className="p-3 rounded-lg bg-amber-50 text-amber-600">
                            <Clock className="h-6 w-6" />
                        </div>
                    </div>

                    <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium text-slate-500 uppercase tracking-wider">Finalizados (Geral)</p>
                            <h3 className="text-3xl font-bold text-slate-900 mt-1">{countFinalizados}</h3>
                        </div>
                        <div className="p-3 rounded-lg bg-emerald-50 text-emerald-600">
                            <CheckCircle2 className="h-6 w-6" />
                        </div>
                    </div>
                </div>

                {/* FILTROS SEGMENTADOS DINÂMICOS */}
                <div className="flex bg-slate-200/60 p-1 rounded-lg w-full max-w-full overflow-x-auto gap-1 no-scrollbar shrink-0">
                    <button
                        onClick={() => setFiltro('Todos')}
                        className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all shrink-0 ${filtro === 'Todos'
                            ? 'bg-white text-slate-900 shadow-sm'
                            : 'text-slate-600 hover:text-slate-900'
                            }`}
                    >
                        Todas Unidades
                    </button>
                    {unidades.map((u) => (
                        <button
                            key={u.id}
                            onClick={() => setFiltro(u.nome)}
                            className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all shrink-0 ${filtro === u.nome
                                ? 'bg-white text-slate-900 shadow-sm'
                                : 'text-slate-600 hover:text-slate-900'
                                }`}
                        >
                            {u.nome}
                        </button>
                    ))}
                </div>

                {/* TABELA GERENCIAL DE ORDENS DE SERVIÇO */}
                <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                    <div className="p-5 border-b border-slate-100 flex items-center justify-between">
                        <h2 className="font-bold text-slate-900">Fila Recente de Chamados</h2>
                        <span className="text-xs font-semibold text-slate-500 bg-slate-100 px-2.5 py-1 rounded-full">
                            {chamadosFiltrados.length} listados
                        </span>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse min-w-[700px]">
                            <thead>
                                <tr className="bg-slate-50/70 border-b border-slate-100 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                                    <th className="p-4 pl-6">ID</th>
                                    <th className="p-4">Unidade</th>
                                    <th className="p-4">Equipamento / Defeito</th>
                                    <th className="p-4">Prioridade</th>
                                    <th className="p-4">Status</th>
                                    <th className="p-4 pr-6 text-right">Ação</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 text-sm">
                                {loading ? (
                                    <tr>
                                        <td colSpan={6} className="p-8 text-center text-slate-400">Carregando dados...</td>
                                    </tr>
                                ) : chamadosFiltrados.length === 0 ? (
                                    <tr>
                                        <td colSpan={6} className="p-8 text-center text-slate-400">Nenhum chamado encontrado nesta unidade.</td>
                                    </tr>
                                ) : chamadosFiltrados.map((chamado) => (
                                    <tr key={chamado.id} className="hover:bg-slate-50/50 transition-all">
                                        <td className="p-4 pl-6 font-mono text-xs font-medium text-slate-400">{chamado.protocolo || chamado.id}</td>
                                        <td className="p-4 font-semibold text-slate-900">{chamado.unidade}</td>
                                        <td className="p-4">
                                            <div className="text-slate-700 font-medium line-clamp-1">{chamado.equipamento}</div>
                                            <div className="text-xs text-slate-400">Registrado em {new Date(chamado.createdAt).toLocaleDateString()}</div>
                                        </td>
                                        <td className="p-4">
                                            <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${chamado.prioridade === 'ALTA' ? 'bg-red-50 text-red-700' :
                                                chamado.prioridade === 'MÉDIA' ? 'bg-amber-50 text-amber-700' : 'bg-slate-100 text-slate-700'
                                                }`}>
                                                {chamado.prioridade || 'MÉDIA'}
                                            </span>
                                        </td>
                                        <td className="p-4">
                                            <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium whitespace-nowrap ${chamado.status === 'ABERTO' ? 'bg-red-100 text-red-800' :
                                                chamado.status === 'EM_ANDAMENTO' ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-800'
                                                }`}>
                                                <span className={`h-1.5 w-1.5 rounded-full shrink-0 ${chamado.status === 'ABERTO' ? 'bg-red-600' :
                                                    chamado.status === 'EM_ANDAMENTO' ? 'bg-amber-500' : 'bg-emerald-600'
                                                    }`} />
                                                {chamado.status}
                                            </span>
                                        </td>
                                        <td className="p-4 pr-6 text-right">
                                            <a href={`/dashboard/chamados/${chamado.id}`} className="inline-flex items-center gap-1 text-xs font-bold text-slate-900 hover:text-amber-500 transition-colors">
                                                Visualizar <ChevronRight className="h-3 w-3" />
                                            </a>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </DashboardLayout>
        </AuthGuard>
    );
}