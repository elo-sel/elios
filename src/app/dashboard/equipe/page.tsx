'use client';

import React, { useState, useEffect } from 'react';
import api from '@/services/api';
import AuthGuard from '@/components/AuthGuard';
import DashboardLayout from '@/components/DashboardLayout';
import { useAuth } from '@/contexts/AuthContext';
import { Plus, Users, UserCog, Mail, ShieldAlert, X } from 'lucide-react';

export default function EquipePage() {
    const { user } = useAuth();
    const [equipe, setEquipe] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);

    // Form
    const [nome, setNome] = useState('');
    const [email, setEmail] = useState('');
    const [role, setRole] = useState('TECNICO');

    useEffect(() => {
        if (user?.tenantId) {
            fetchEquipe();
        }
    }, [user]);

    const fetchEquipe = async () => {
        try {
            setLoading(true);
            const res = await api.get(`/users?tenantId=${user?.tenantId}`);
            // Filtra o proprietário atual se não quiser que ele se veja, mas vamos listar todos (exceto CEO que o backend já omite)
            setEquipe(res.data);
        } catch (error) {
            console.error("Erro ao buscar equipe", error);
        } finally {
            setLoading(false);
        }
    };

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await api.post('/users', {
                name: nome,
                email,
                role,
                tenantId: user?.tenantId,
                accessLevel: role === 'GERENTE_UNIDADE' ? 'Gerencial' : 'Operacional'
            });
            setShowModal(false);
            setNome(''); setEmail(''); setRole('TECNICO');
            fetchEquipe();
        } catch (error: any) {
            alert(error.response?.data?.error || 'Erro ao criar usuário.');
        }
    };

    return (
        <AuthGuard allowedRoles={['PROPRIETARIO']}>
            <DashboardLayout title="Gestão de Equipe Técnica">
                
                <div className="flex justify-end mb-6">
                    <button 
                        onClick={() => setShowModal(true)}
                        className="bg-amber-500 hover:bg-amber-600 text-white px-4 py-2 rounded-lg font-bold text-sm flex items-center gap-2 transition-colors"
                    >
                        <Plus className="h-4 w-4" /> Novo Membro
                    </button>
                </div>

                <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse min-w-[600px]">
                            <thead>
                                <tr className="bg-slate-50/70 border-b border-slate-100 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                                    <th className="p-4 pl-6">Membro</th>
                                    <th className="p-4">Cargo / Função</th>
                                    <th className="p-4">Nível de Acesso</th>
                                    <th className="p-4">Status</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 text-sm">
                                {loading ? (
                                    <tr>
                                        <td colSpan={4} className="p-8 text-center text-slate-400">Carregando equipe...</td>
                                    </tr>
                                ) : equipe.length === 0 ? (
                                    <tr>
                                        <td colSpan={4} className="p-8 text-center text-slate-400">Nenhum membro encontrado na equipe.</td>
                                    </tr>
                                ) : equipe.map((membro) => (
                                    <tr key={membro.id} className="hover:bg-slate-50/50 transition-all">
                                        <td className="p-4 pl-6">
                                            <div className="flex items-center gap-3">
                                                <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center text-slate-600 font-bold text-xs shrink-0">
                                                    {membro.name.charAt(0)}
                                                </div>
                                                <div>
                                                    <div className="font-bold text-slate-900">{membro.name}</div>
                                                    <div className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                                                        <Mail className="h-3 w-3" /> {membro.email}
                                                    </div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="p-4">
                                            <div className="flex items-center gap-2">
                                                {membro.role === 'TECNICO' ? <Users className="h-4 w-4 text-slate-400" /> :
                                                 membro.role === 'GERENTE_UNIDADE' ? <UserCog className="h-4 w-4 text-slate-400" /> :
                                                 <ShieldAlert className="h-4 w-4 text-slate-400" />}
                                                <span className="font-medium text-slate-700">
                                                    {membro.role === 'GERENTE_UNIDADE' ? 'Gerente de Unidade' :
                                                     membro.role === 'TECNICO' ? 'Técnico Manutenção' : membro.role}
                                                </span>
                                            </div>
                                        </td>
                                        <td className="p-4">
                                            <span className="text-slate-600 text-xs border border-slate-200 px-2 py-0.5 rounded-md bg-slate-50">
                                                {membro.accessLevel || 'Não Definido'}
                                            </span>
                                        </td>
                                        <td className="p-4">
                                            <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-bold ${!membro.mustChangePassword ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>
                                                {membro.mustChangePassword ? 'Pendente Troca Senha' : 'Ativo'}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* MODAL NOVO MEMBRO */}
                {showModal && (
                    <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                        <div className="bg-white rounded-2xl w-full max-w-md shadow-xl animate-in zoom-in-95 duration-200">
                            <div className="flex items-center justify-between p-5 border-b border-slate-100">
                                <h3 className="font-bold text-slate-900">Novo Membro na Equipe</h3>
                                <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-600 p-1">
                                    <X className="h-5 w-5" />
                                </button>
                            </div>
                            <form onSubmit={handleCreate} className="p-5 space-y-4">
                                <div className="space-y-1.5">
                                    <label className="text-xs font-bold uppercase text-slate-500">Nome Completo <span className="text-red-500">*</span></label>
                                    <input required value={nome} onChange={e => setNome(e.target.value)} type="text" placeholder="Nome do colaborador" className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm bg-slate-50 focus:bg-white focus:outline-none focus:border-amber-500" />
                                </div>
                                <div className="space-y-1.5">
                                    <label className="text-xs font-bold uppercase text-slate-500">E-mail <span className="text-red-500">*</span></label>
                                    <input required value={email} onChange={e => setEmail(e.target.value)} type="email" placeholder="email@empresa.com" className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm bg-slate-50 focus:bg-white focus:outline-none focus:border-amber-500" />
                                </div>
                                <div className="space-y-1.5">
                                    <label className="text-xs font-bold uppercase text-slate-500">Função / Perfil</label>
                                    <select required value={role} onChange={e => setRole(e.target.value)} className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm bg-slate-50 focus:bg-white focus:outline-none focus:border-amber-500">
                                        <option value="TECNICO">Técnico de Manutenção</option>
                                        <option value="GERENTE_UNIDADE">Gerente de Unidade</option>
                                    </select>
                                </div>
                                <div className="bg-amber-50 p-3 rounded-lg border border-amber-100 mt-2">
                                    <p className="text-xs text-amber-800">
                                        A senha provisória padrão será <strong>Elo@2026</strong>. O usuário será forçado a trocá-la no primeiro acesso.
                                    </p>
                                </div>
                                <button type="submit" className="w-full bg-amber-500 hover:bg-amber-600 text-white font-bold py-3 rounded-xl transition-colors">
                                    Cadastrar Usuário
                                </button>
                            </form>
                        </div>
                    </div>
                )}
            </DashboardLayout>
        </AuthGuard>
    );
}
