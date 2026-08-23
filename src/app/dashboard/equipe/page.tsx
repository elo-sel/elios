'use client';

import React, { useEffect, useState } from 'react';
import api from '@/services/api';
import AuthGuard from '@/components/AuthGuard';
import DashboardLayout from '@/components/DashboardLayout';
import { useAuth } from '@/contexts/AuthContext';
import { Plus, Users, UserCog, Mail, ShieldAlert, X, Phone, Edit2, KeyRound } from 'lucide-react';

const processamento_rotuloFuncao = (role: string) => role === 'GERENTE_UNIDADE' ? 'Gerente de Unidade' : role === 'AUXILIAR' ? 'Auxiliar de Manutenção' : 'Técnico de Manutenção';

export default function EquipePage() {
    const { user } = useAuth();
    const [equipe, setEquipe] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    
    // Form state
    const [editingId, setEditingId] = useState<string | null>(null);
    const [nome, setNome] = useState('');
    const [email, setEmail] = useState('');
    const [phone, setPhone] = useState('');
    const [role, setRole] = useState('TECNICO');
    const [whatsappOptIn, setWhatsappOptIn] = useState(true);

    const inputClasses = "w-full border border-slate-200 rounded-xl px-4 py-2.5 bg-slate-50 focus:border-amber-500 focus:outline-none";

    const processamento_buscarEquipe = async () => {
        try { 
            setLoading(true); 
            setEquipe((await api.get(`/users?tenantId=${user?.tenantId}`)).data); 
        }
        catch (error) { console.error('Erro ao buscar equipe', error); }
        finally { setLoading(false); }
    };

    useEffect(() => { 
        if (user?.tenantId) processamento_buscarEquipe(); 
    }, [user?.tenantId]);

    const openNewModal = () => {
        setEditingId(null);
        setNome('');
        setEmail('');
        setPhone('');
        setRole('TECNICO');
        setWhatsappOptIn(true);
        setShowModal(true);
    };

    const openEditModal = (membro: any) => {
        setEditingId(membro.id);
        setNome(membro.name || '');
        setEmail(membro.email || '');
        setPhone(membro.phone || '');
        setRole(membro.role || 'TECNICO');
        setWhatsappOptIn(membro.whatsappOptIn ?? true);
        setShowModal(true);
    };

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const data = { 
                name: nome, 
                email, 
                phone, 
                role, 
                tenantId: user?.tenantId, 
                whatsappOptIn, 
                accessLevel: role === 'GERENTE_UNIDADE' ? 'Gerencial' : 'Operacional' 
            };

            if (editingId) {
                await api.patch(`/users/${editingId}`, data);
            } else {
                await api.post('/users', data);
            }
            
            setShowModal(false); 
            processamento_buscarEquipe();
        } catch (error: any) { 
            alert(error.response?.data?.error || 'Erro ao salvar usuário.'); 
        }
    };

    const handleResetPassword = async (membroId: string) => {
        if (!confirm('Deseja resetar a senha deste usuário para o padrão? Ele deverá trocar no próximo acesso.')) return;
        try {
            await api.post(`/users/${membroId}/reset-password`);
            alert('Senha resetada com sucesso!');
            processamento_buscarEquipe();
        } catch (error: any) {
            alert(error.response?.data?.error || 'Erro ao resetar senha.');
        }
    };

    return (
        <AuthGuard allowedRoles={['PROPRIETARIO', 'GERENTE_UNIDADE']}>
            <DashboardLayout title="Gestão de Equipe">
                <div className="flex justify-end mb-6">
                    <button onClick={openNewModal} className="bg-amber-500 hover:bg-amber-600 text-white px-4 py-2 rounded-lg font-bold text-sm flex items-center gap-2">
                        <Plus className="h-4 w-4" /> Novo Membro
                    </button>
                </div>
                
                <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left min-w-[760px]">
                            <thead>
                                <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-500 uppercase">
                                    <th className="p-4 pl-6">Membro</th>
                                    <th className="p-4">Celular</th>
                                    <th className="p-4">Função</th>
                                    <th className="p-4">Acesso</th>
                                    <th className="p-4">Status</th>
                                    <th className="p-4 pr-6 text-right">Ações</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-200 text-sm">
                                {loading ? (
                                    <tr>
                                        <td colSpan={6} className="p-8 text-center text-slate-400">Carregando equipe...</td>
                                    </tr>
                                ) : equipe.map(membro => (
                                    <tr key={membro.id} className="hover:bg-slate-50">
                                        <td className="p-4 pl-6">
                                            <div className="flex items-center gap-3">
                                                <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center font-bold text-xs">{membro.name?.charAt(0)}</div>
                                                <div>
                                                    <div className="font-bold">{membro.name}</div>
                                                    <div className="text-xs text-slate-500 flex gap-1 items-center"><Mail className="h-3 w-3" />{membro.email}</div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="p-4 text-slate-600">
                                            <span className="flex items-center gap-1"><Phone className="h-3.5 w-3.5" />{membro.phone || 'Não informado'}</span>
                                        </td>
                                        <td className="p-4">
                                            <span className="flex items-center gap-2">
                                                {membro.role === 'GERENTE_UNIDADE' ? <UserCog className="h-4 w-4" /> : membro.role === 'AUXILIAR' ? <ShieldAlert className="h-4 w-4" /> : <Users className="h-4 w-4" />}
                                                {processamento_rotuloFuncao(membro.role)}
                                            </span>
                                        </td>
                                        <td className="p-4 text-xs">{membro.accessLevel || 'Operacional'}</td>
                                        <td className="p-4">
                                            <span className="text-xs font-bold text-emerald-700">{membro.mustChangePassword ? 'Pendente troca de senha' : 'Ativo'}</span>
                                        </td>
                                        <td className="p-4 pr-6 text-right">
                                            <div className="flex items-center justify-end gap-2">
                                                <button onClick={() => openEditModal(membro)} className="p-1.5 text-slate-400 hover:text-amber-500 hover:bg-amber-50 rounded-lg" title="Editar">
                                                    <Edit2 className="h-4 w-4" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>

                {showModal && (
                    <div className="fixed inset-0 bg-slate-900/50 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
                        <div className="bg-white rounded-2xl w-full max-w-md shadow-xl overflow-hidden">
                            <div className="flex justify-between items-center p-5 border-b border-slate-200 bg-slate-50">
                                <h3 className="font-bold text-slate-800">{editingId ? 'Editar membro' : 'Novo membro na equipe'}</h3>
                                <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-600"><X className="h-5 w-5" /></button>
                            </div>
                            <form onSubmit={handleSave} className="p-5 space-y-4">
                                <div>
                                    <label className="text-xs font-bold text-slate-500 mb-1 block">Nome Completo</label>
                                    <input required value={nome} onChange={e => setNome(e.target.value)} placeholder="Nome completo" className={inputClasses} />
                                </div>
                                <div>
                                    <label className="text-xs font-bold text-slate-500 mb-1 block">E-mail</label>
                                    <input required type="email" value={email} onChange={e => setEmail(e.target.value)} disabled={!!editingId} placeholder="email@empresa.com" className={`${inputClasses} ${editingId ? 'opacity-60 cursor-not-allowed' : ''}`} />
                                </div>
                                <div>
                                    <label className="text-xs font-bold text-slate-500 mb-1 block">Celular (WhatsApp)</label>
                                    <input required value={phone} onChange={e => setPhone(e.target.value)} placeholder="Celular com DDI e DDD (+55...)" className={inputClasses} />
                                </div>
                                <div>
                                    <label className="text-xs font-bold text-slate-500 mb-1 block">Função</label>
                                    <select value={role} onChange={e => setRole(e.target.value)} className={inputClasses}>
                                        <option value="TECNICO">Técnico de Manutenção</option>
                                        <option value="AUXILIAR">Auxiliar de Manutenção</option>
                                        <option value="GERENTE_UNIDADE">Gerente de Unidade</option>
                                    </select>
                                </div>
                                <label className="flex gap-2 text-sm text-slate-600 items-center">
                                    <input type="checkbox" checked={whatsappOptIn} onChange={e => setWhatsappOptIn(e.target.checked)} className="rounded text-amber-500 focus:ring-amber-500" /> 
                                    Autoriza avisos pelo WhatsApp Web
                                </label>
                                
                                {editingId && (
                                    <div className="pt-2">
                                        <button type="button" onClick={() => handleResetPassword(editingId)} className="w-full flex justify-center items-center gap-2 border border-rose-200 text-rose-600 hover:bg-rose-50 font-bold py-2.5 rounded-xl text-sm transition-colors">
                                            <KeyRound className="h-4 w-4" /> Resetar Senha
                                        </button>
                                    </div>
                                )}

                                <div className="pt-2">
                                    <button type="submit" className="w-full bg-amber-500 text-white font-bold py-3 rounded-xl hover:bg-amber-600 transition-colors">
                                        {editingId ? 'Salvar Alterações' : 'Cadastrar Usuário'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}
            </DashboardLayout>
        </AuthGuard>
    );
}
