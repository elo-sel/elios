'use client';

import React, { useState, useEffect } from 'react';
import api from '@/services/api';
import AuthGuard from '@/components/AuthGuard';
import DashboardLayout from '@/components/DashboardLayout';
import { Plus, Edit2, Store, MapPin, X } from 'lucide-react';

export default function UnidadesPage() {
    const [unidades, setUnidades] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    
    // Form
    const [editingUnit, setEditingUnit] = useState<any>(null);
    const [nome, setNome] = useState('');
    const [cnpj, setCnpj] = useState('');
    const [endereco, setEndereco] = useState('');
    const [status, setStatus] = useState('ATIVA');

    useEffect(() => {
        fetchUnidades();
    }, []);

    const fetchUnidades = async () => {
        try {
            setLoading(true);
            const res = await api.get('/units');
            setUnidades(res.data);
        } catch (error) {
            console.error("Erro ao buscar unidades", error);
        } finally {
            setLoading(false);
        }
    };

    const openNewModal = () => {
        setEditingUnit(null);
        setNome(''); setCnpj(''); setEndereco(''); setStatus('ATIVA');
        setShowModal(true);
    };

    const openEditModal = (u: any) => {
        setEditingUnit(u);
        setNome(u.nome || '');
        setCnpj(u.cnpj || '');
        setEndereco(u.endereco || '');
        setStatus(u.status || 'ATIVA');
        setShowModal(true);
    };

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            if (editingUnit) {
                await api.patch(`/units/${editingUnit.id}`, { nome, cnpj, endereco, status });
            } else {
                await api.post('/units', { nome, cnpj, endereco, status });
            }
            setShowModal(false);
            fetchUnidades();
        } catch (error: any) {
            alert(error.response?.data?.error || 'Erro ao salvar unidade.');
        }
    };

    return (
        <AuthGuard allowedRoles={['PROPRIETARIO']}>
            <DashboardLayout title="Gestão de Unidades">
                
                <div className="flex justify-end mb-6">
                    <button 
                        onClick={openNewModal}
                        className="bg-amber-500 hover:bg-amber-600 text-white px-4 py-2 rounded-lg font-bold text-sm flex items-center gap-2 transition-colors"
                    >
                        <Plus className="h-4 w-4" /> Nova Unidade
                    </button>
                </div>

                <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse min-w-[600px]">
                            <thead>
                                <tr className="bg-slate-50/70 border-b border-slate-100 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                                    <th className="p-4 pl-6">Nome / CNPJ</th>
                                    <th className="p-4">Endereço</th>
                                    <th className="p-4">Status</th>
                                    <th className="p-4 pr-6 text-right">Ação</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 text-sm">
                                {loading ? (
                                    <tr>
                                        <td colSpan={4} className="p-8 text-center text-slate-400">Carregando unidades...</td>
                                    </tr>
                                ) : unidades.length === 0 ? (
                                    <tr>
                                        <td colSpan={4} className="p-8 text-center text-slate-400">Nenhuma unidade cadastrada.</td>
                                    </tr>
                                ) : unidades.map((u) => (
                                    <tr key={u.id} className="hover:bg-slate-50/50 transition-all">
                                        <td className="p-4 pl-6">
                                            <div className="font-bold text-slate-900 flex items-center gap-2">
                                                <Store className="h-4 w-4 text-slate-400" /> {u.nome}
                                            </div>
                                            {u.cnpj && <div className="text-xs text-slate-400 mt-0.5">{u.cnpj}</div>}
                                        </td>
                                        <td className="p-4">
                                            {u.endereco ? (
                                                <div className="flex items-center gap-1.5 text-slate-600">
                                                    <MapPin className="h-3.5 w-3.5 shrink-0" /> {u.endereco}
                                                </div>
                                            ) : (
                                                <span className="text-slate-400 text-xs italic">Não informado</span>
                                            )}
                                        </td>
                                        <td className="p-4">
                                            <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-bold ${u.status === 'ATIVA' ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}>
                                                {u.status}
                                            </span>
                                        </td>
                                        <td className="p-4 pr-6 text-right">
                                            <button onClick={() => openEditModal(u)} className="p-1.5 text-slate-400 hover:text-amber-500 hover:bg-amber-50 rounded-md transition-all" title="Editar Unidade">
                                                <Edit2 className="h-4 w-4" />
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* MODAL NOVA/EDITAR UNIDADE */}
                {showModal && (
                    <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                        <div className="bg-white rounded-2xl w-full max-w-md shadow-xl animate-in zoom-in-95 duration-200">
                            <div className="flex items-center justify-between p-5 border-b border-slate-100">
                                <h3 className="font-bold text-slate-900">{editingUnit ? 'Editar Unidade' : 'Cadastrar Nova Unidade'}</h3>
                                <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-600 p-1">
                                    <X className="h-5 w-5" />
                                </button>
                            </div>
                            <form onSubmit={handleSave} className="p-5 space-y-4">
                                <div className="space-y-1.5">
                                    <label className="text-xs font-bold uppercase text-slate-500">Nome da Unidade <span className="text-red-500">*</span></label>
                                    <input required value={nome} onChange={e => setNome(e.target.value)} type="text" placeholder="Ex: Açougue Centro" className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm bg-slate-50 focus:bg-white focus:outline-none focus:border-amber-500" />
                                </div>
                                <div className="space-y-1.5">
                                    <label className="text-xs font-bold uppercase text-slate-500">CNPJ (Opcional)</label>
                                    <input value={cnpj} onChange={e => setCnpj(e.target.value)} type="text" placeholder="00.000.000/0001-00" className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm bg-slate-50 focus:bg-white focus:outline-none focus:border-amber-500" />
                                </div>
                                <div className="space-y-1.5">
                                    <label className="text-xs font-bold uppercase text-slate-500">Endereço (Opcional)</label>
                                    <input value={endereco} onChange={e => setEndereco(e.target.value)} type="text" placeholder="Rua Exemplo, 123" className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm bg-slate-50 focus:bg-white focus:outline-none focus:border-amber-500" />
                                </div>
                                
                                {editingUnit && (
                                    <div className="space-y-1.5">
                                        <label className="text-xs font-bold uppercase text-slate-500">Status</label>
                                        <select value={status} onChange={e => setStatus(e.target.value)} className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm bg-slate-50 focus:bg-white focus:outline-none focus:border-amber-500">
                                            <option value="ATIVA">ATIVA</option>
                                            <option value="INATIVA">INATIVA</option>
                                        </select>
                                    </div>
                                )}
                                
                                <button type="submit" className="w-full bg-amber-500 hover:bg-amber-600 text-white font-bold py-3 rounded-xl mt-2 transition-colors">
                                    Salvar Alterações
                                </button>
                            </form>
                        </div>
                    </div>
                )}
            </DashboardLayout>
        </AuthGuard>
    );
}
