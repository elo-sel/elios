'use client';

import React, { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import api from '@/services/api';
import AuthGuard from '@/components/AuthGuard';
import DashboardLayout from '@/components/DashboardLayout';
import { useAuth } from '@/contexts/AuthContext';
import { Camera, X, CheckCircle2, FileText, MessageCircle } from 'lucide-react';

export default function MobileFormChamado() {
    const router = useRouter();

    const { user } = useAuth();
    
    // Estados do formulário
    const [unidades, setUnidades] = useState<any[]>([]);
    const [unidade, setUnidade] = useState('');
    const [unidadeNome, setUnidadeNome] = useState('');
    const [equipamento, setEquipamento] = useState('');
    const [descricao, setDescricao] = useState('');
    const [prioridade, setPrioridade] = useState('Média');
    const [imagens, setImagens] = useState<File[]>([]);
    const [enviado, setEnviado] = useState(false);
    const [loadingUnits, setLoadingUnits] = useState(true);
    const [saving, setSaving] = useState(false);
    const [protocoloGerado, setProtocoloGerado] = useState('');
    const [destinatariosWhatsApp, setDestinatariosWhatsApp] = useState<any[]>([]);

    const fileInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        const fetchUnidades = async () => {
            try {
                const res = await api.get('/units');
                setUnidades(res.data);
            } catch (error) {
                console.error("Erro ao buscar unidades", error);
            } finally {
                setLoadingUnits(false);
            }
        };
        fetchUnidades();
    }, []);

    // Simulação de captura/upload de imagem local para o protótipo
    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files) {
            const filesArray = Array.from(e.target.files);
            setImagens((prev) => [...prev, ...filesArray]);
        }
    };

    const removerImagem = (index: number) => {
        setImagens((prev) => prev.filter((_, i) => i !== index));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!unidade || !equipamento || !descricao) return;

        try {
            setSaving(true);
            const formData = new FormData();
            formData.append('tenantId', user?.tenantId || '');
            formData.append('unitId', unidade);
            formData.append('unidade', unidadeNome);
            formData.append('createdBy', user?.id || '');
            formData.append('equipment', equipamento);
            formData.append('description', descricao);
            formData.append('priority', prioridade);
            
            // Adiciona os arquivos
            imagens.forEach(file => {
                formData.append('images', file);
            });

            const res = await api.post('/orders', formData);

            setProtocoloGerado(res.data.protocolo);
            try {
                const equipe = (await api.get(`/users?tenantId=${user?.tenantId}`)).data;
                setDestinatariosWhatsApp(equipe.filter((m: any) => ['TECNICO', 'AUXILIAR'].includes(m.role) && m.phone && m.whatsappOptIn));
            } catch { setDestinatariosWhatsApp([]); }
            setEnviado(true);
        } catch (error: any) {
            console.error("Erro ao salvar chamado", error);
            const msg = error.response?.data?.error || error.message || 'Erro desconhecido';
            alert(`Erro do servidor: ${msg}`);
        } finally {
            setSaving(false);
        }
    };

    if (enviado) {
        return (
            <AuthGuard allowedRoles={['PROPRIETARIO', 'GERENTE_UNIDADE']}>
                <DashboardLayout title="Chamado Concluído">
                    <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm max-w-sm w-full mx-auto space-y-6 mt-10 text-center">
                        <div className="w-16 h-16 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
                            <CheckCircle2 className="h-10 w-10" />
                        </div>
                        <div className="space-y-2">
                            <h2 className="text-xl font-bold text-slate-900">Chamado Aberto!</h2>
                            <p className="text-sm text-slate-500">
                                O protocolo correspondente foi gerado com sucesso na fila de manutenção.
                            </p>
                            <div className="bg-slate-50 font-mono text-xs font-semibold text-slate-600 p-2.5 rounded-lg border border-slate-100 mt-2">
                                PROTOCOLO: {protocoloGerado}
                            </div>
                        </div>
                            <div className="space-y-2"><p className="text-xs font-bold uppercase text-slate-500">Notificar equipe pelo WhatsApp Web</p>{destinatariosWhatsApp.length ? destinatariosWhatsApp.map((membro: any) => <a key={membro.id} target="_blank" rel="noreferrer" href={`https://wa.me/${String(membro.phone).replace(/\D/g, '')}?text=${encodeURIComponent(`Novo chamado ${protocoloGerado} - ${unidadeNome} / ${equipamento}. Acesse a plataforma para consultar os detalhes.`)}`} className="w-full bg-emerald-600 text-white font-bold text-sm py-3 rounded-xl flex items-center justify-center gap-2"><MessageCircle className="h-4 w-4" /> Avisar {membro.name}</a>) : <p className="text-xs text-slate-500">Nenhum técnico ou auxiliar com WhatsApp autorizado foi encontrado.</p>}</div><button onClick={() => router.push('/dashboard')} className="w-full bg-slate-900 text-white font-bold text-sm py-3 rounded-xl hover:bg-slate-800 transition-all">Voltar ao Dashboard</button>
                    </div>
                </DashboardLayout>
            </AuthGuard>
        );
    }

    return (
        <AuthGuard allowedRoles={['PROPRIETARIO', 'GERENTE_UNIDADE']}>
            <DashboardLayout title="Relatar Problema" showBackButton>
                
                <div className="bg-white rounded-xl border border-slate-200 shadow-sm max-w-2xl mx-auto overflow-hidden">
                    <form onSubmit={handleSubmit} className="p-6 md:p-8 flex flex-col space-y-8">
                        
                        <div className="space-y-6">
                            {/* SELEÇÃO DA UNIDADE */}
                            <div className="space-y-2">
                                <label className="text-xs font-bold uppercase tracking-wider text-slate-400">Onde está o problema? *</label>
                                <select
                                    required
                                    value={unidade}
                                    onChange={(e) => {
                                        setUnidade(e.target.value);
                                        const u = unidades.find(un => un.id === e.target.value);
                                        if (u) setUnidadeNome(u.nome);
                                    }}
                                    className="w-full border border-slate-200 rounded-xl px-4 py-3 bg-slate-50 text-slate-800 text-sm focus:outline-none focus:border-amber-500 transition-all"
                                >
                                    <option value="">{loadingUnits ? 'Carregando unidades...' : 'Selecione a Unidade'}</option>
                                    {unidades.map(u => (
                                        <option key={u.id} value={u.id}>{u.nome}</option>
                                    ))}
                                </select>
                            </div>

                            {/* EQUIPAMENTO COM DEFEITO */}
                            <div className="space-y-2">
                                <label className="text-xs font-bold uppercase tracking-wider text-slate-400">Equipamento / Máquina *</label>
                                <input
                                    type="text"
                                    required
                                    placeholder="Ex: Câmera Fria 02, Fogão, Balança"
                                    value={equipamento}
                                    onChange={(e) => setEquipamento(e.target.value)}
                                    className="w-full border border-slate-200 rounded-xl px-4 py-3 bg-slate-50 text-slate-800 text-sm placeholder:text-slate-400 focus:outline-none focus:border-amber-500 transition-all"
                                />
                            </div>

                            {/* SELEÇÃO DE PRIORIDADE */}
                            <div className="space-y-2">
                                <label className="text-xs font-bold uppercase tracking-wider text-slate-400">Gravidade da Situação</label>
                                <div className="grid grid-cols-3 gap-3">
                                    {['Baixa', 'Média', 'Alta'].map((p) => (
                                        <button
                                            key={p}
                                            type="button"
                                            onClick={() => setPrioridade(p)}
                                            className={`py-3 rounded-xl font-bold text-xs border transition-all ${prioridade === p
                                                    ? p === 'Alta' ? 'bg-red-50 border-red-200 text-red-700'
                                                        : p === 'Média' ? 'bg-amber-50 border-amber-200 text-amber-700'
                                                            : 'bg-slate-100 border-slate-300 text-slate-800'
                                                    : 'bg-white border-slate-200 text-slate-500 hover:bg-slate-50'
                                                }`}
                                        >
                                            {p}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* DESCRIÇÃO DO DEFEITO */}
                            <div className="space-y-2">
                                <label className="text-xs font-bold uppercase tracking-wider text-slate-400">O que está acontecendo? *</label>
                                <textarea
                                    required
                                    rows={4}
                                    placeholder="Descreva brevemente o problema para o técnico..."
                                    value={descricao}
                                    onChange={(e) => setDescricao(e.target.value)}
                                    className="w-full border border-slate-200 rounded-xl px-4 py-3 bg-slate-50 text-slate-800 text-sm placeholder:text-slate-400 focus:outline-none focus:border-amber-500 transition-all resize-none"
                                />
                            </div>

                            {/* SESSÃO DE MÍDIA / INPUT DE FOTOS */}
                            <div className="space-y-3">
                                <label className="text-xs font-bold uppercase tracking-wider text-slate-400">Evidências Visuais (Fotos)</label>

                                <div className="grid grid-cols-3 md:grid-cols-4 gap-3">
                                    {/* Botão de engajamento do Input oculto */}
                                    <button
                                        type="button"
                                        onClick={() => fileInputRef.current?.click()}
                                        className="aspect-square border-2 border-dashed border-slate-200 rounded-xl flex flex-col items-center justify-center text-slate-400 bg-slate-50 hover:bg-slate-100 transition-all"
                                    >
                                        <Camera className="h-6 w-6 mb-1 text-slate-400" />
                                        <span className="text-[11px] font-bold">Adicionar</span>
                                    </button>

                                    {/* Grid contendo as mídias prontas para envio */}
                                    {imagens.map((file, idx) => (
                                        <div key={idx} className="aspect-square rounded-xl border border-slate-200 relative overflow-hidden bg-slate-100 group">
                                            <img src={URL.createObjectURL(file)} alt="Evidência" className="w-full h-full object-cover" />
                                            <button
                                                type="button"
                                                onClick={() => removerImagem(idx)}
                                                className="absolute top-1.5 right-1.5 bg-slate-900/80 hover:bg-red-600 text-white p-1.5 rounded-lg transition-colors"
                                            >
                                                <X className="h-3 w-3" />
                                            </button>
                                        </div>
                                    ))}
                                </div>

                                {/* Input HTML oculto que aceita múltiplos arquivos de imagem */}
                                <input
                                    type="file"
                                    ref={fileInputRef}
                                    onChange={handleImageChange}
                                    accept="image/*"
                                    multiple
                                    className="hidden"
                                />
                                <p className="text-xs text-slate-400 flex items-center gap-1.5 mt-2">
                                    <FileText className="h-3.5 w-3.5" /> Você pode tirar fotos direto da câmera ou subir da galeria.
                                </p>
                            </div>
                        </div>

                        {/* BOTÃO DE SUBMISSÃO */}
                        <div className="pt-6 border-t border-slate-100">
                            <button
                                type="submit"
                                disabled={!unidade || !equipamento || !descricao}
                                className={`w-full font-bold text-sm py-4 rounded-xl text-center shadow-sm transition-all ${(!unidade || !equipamento || !descricao)
                                        ? 'bg-slate-100 text-slate-400 cursor-not-allowed shadow-none'
                                        : 'bg-amber-500 text-white hover:bg-amber-600 active:scale-[0.99]'
                                    }`}
                            >
                                Enviar Chamado para Manutenção
                            </button>
                        </div>
                    </form>
                </div>
            </DashboardLayout>
        </AuthGuard>
    );
}