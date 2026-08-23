'use client';

import React, { useState, useEffect, useRef } from 'react';
import api from '@/services/api';
import AuthGuard from '@/components/AuthGuard';
import DashboardLayout from '@/components/DashboardLayout';
import { useAuth } from '@/contexts/AuthContext';
import { MapPin, Eye, Check, CheckCircle2, Camera, X, Package, MessageSquare, User, Image as ImageIcon } from 'lucide-react';

// --- Modal de Tratativa do Técnico/Auxiliar ---
function ModalTratativa({ chamado, onClose, onConfirm }: {
    chamado: any;
    onClose: () => void;
    onConfirm: (status: 'FINALIZADO' | 'PENDENTE', comments: string, fotos: File[]) => Promise<void>;
}) {
    const [comments, setComments] = useState('');
    const [fotos, setFotos] = useState<File[]>([]);
    const [previews, setPreviews] = useState<string[]>([]);
    const [saving, setSaving] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const addFotos = (files: FileList | null) => {
        if (!files) return;
        const newFiles = Array.from(files).slice(0, 5 - fotos.length);
        setFotos(prev => [...prev, ...newFiles]);
        newFiles.forEach(f => {
            const reader = new FileReader();
            reader.onload = (e) => setPreviews(prev => [...prev, e.target?.result as string]);
            reader.readAsDataURL(f);
        });
    };

    const removeFoto = (idx: number) => {
        setFotos(prev => prev.filter((_, i) => i !== idx));
        setPreviews(prev => prev.filter((_, i) => i !== idx));
    };

    const handleConfirm = async (status: 'FINALIZADO' | 'PENDENTE') => {
        if (!comments.trim()) {
            alert('Por favor, registre um comentário sobre a tratativa.');
            return;
        }
        setSaving(true);
        try {
            await onConfirm(status, comments, fotos);
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-slate-900/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-white w-full max-w-lg rounded-2xl shadow-2xl max-h-[95vh] overflow-y-auto">
                {/* Header */}
                <div className="p-6 border-b border-slate-100 flex justify-between items-start sticky top-0 bg-white rounded-t-2xl">
                    <div>
                        <p className="text-xs font-bold text-amber-500 uppercase tracking-wider">Registrar Tratativa</p>
                        <h2 className="text-lg font-bold text-slate-900 mt-0.5">{chamado.equipment}</h2>
                    </div>
                    <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-slate-100 transition-colors">
                        <X className="h-5 w-5 text-slate-400" />
                    </button>
                </div>

                <div className="p-6 space-y-5">
                    {/* Comentário obrigatório */}
                    <div>
                        <label className="text-xs font-bold uppercase tracking-wider text-slate-400 block mb-2">
                            Registro da tratativa <span className="text-red-500">*</span>
                        </label>
                        <textarea
                            value={comments}
                            onChange={(e) => setComments(e.target.value)}
                            placeholder="Descreva o que foi feito, o problema encontrado, peças necessárias..."
                            rows={4}
                            className="w-full border border-slate-200 rounded-xl p-3.5 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-amber-400 focus:border-transparent resize-none"
                        />
                    </div>

                    {/* Upload de fotos */}
                    <div>
                        <label className="text-xs font-bold uppercase tracking-wider text-slate-400 block mb-2">
                            Fotos da Tratativa (até 5)
                        </label>
                        <div className="grid grid-cols-3 gap-2">
                            {previews.map((src, i) => (
                                <div key={i} className="relative aspect-square rounded-xl overflow-hidden border border-slate-200 bg-slate-100">
                                    <img src={src} alt="" className="w-full h-full object-cover" />
                                    <button
                                        onClick={() => removeFoto(i)}
                                        className="absolute top-1.5 right-1.5 bg-slate-900/70 text-white rounded-full p-0.5"
                                    >
                                        <X className="h-3 w-3" />
                                    </button>
                                </div>
                            ))}
                            {fotos.length < 5 && (
                                <button
                                    onClick={() => fileInputRef.current?.click()}
                                    className="aspect-square rounded-xl border-2 border-dashed border-slate-200 hover:border-amber-400 flex flex-col items-center justify-center gap-1.5 text-slate-400 hover:text-amber-500 transition-colors"
                                >
                                    <Camera className="h-5 w-5" />
                                    <span className="text-[10px] font-bold">Adicionar</span>
                                </button>
                            )}
                        </div>
                        <input ref={fileInputRef} type="file" accept="image/*" multiple className="hidden" onChange={(e) => addFotos(e.target.files)} />
                    </div>

                    {/* Pergunta de resolução */}
                    <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 space-y-3">
                        <p className="text-sm font-bold text-slate-800 text-center">O equipamento está operacional?</p>

                        <button
                            onClick={() => handleConfirm('FINALIZADO')}
                            disabled={saving}
                            className="w-full bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-bold text-sm py-3.5 rounded-xl transition-all shadow-sm flex items-center justify-center gap-2"
                        >
                            <CheckCircle2 className="h-5 w-5" />
                            Sim, 100% Operacional — Finalizar
                        </button>

                        <button
                            onClick={() => handleConfirm('PENDENTE')}
                            disabled={saving}
                            className="w-full bg-orange-500 hover:bg-orange-600 disabled:opacity-50 text-white font-bold text-sm py-3.5 rounded-xl transition-all shadow-sm flex items-center justify-center gap-2"
                        >
                            <Package className="h-5 w-5" />
                            Não, Aguardando Peça — Pausar
                        </button>
                    </div>

                    {saving && (
                        <p className="text-center text-xs text-slate-400 font-medium animate-pulse">Salvando tratativa...</p>
                    )}
                </div>
            </div>
        </div>
    );
}

// --- Lightbox de Imagem ---
function Lightbox({ url, onClose }: { url: string; onClose: () => void }) {
    return (
        <div
            className="fixed inset-0 bg-slate-900/90 z-[60] flex items-center justify-center p-4"
            onClick={onClose}
        >
            <button onClick={onClose} className="absolute top-4 right-4 bg-white/10 text-white p-2 rounded-full hover:bg-white/20">
                <X className="h-6 w-6" />
            </button>
            <img
                src={url}
                alt="Evidência ampliada"
                className="max-w-full max-h-full object-contain rounded-xl shadow-2xl"
                onClick={(e) => e.stopPropagation()}
            />
        </div>
    );
}

// --- Tela Principal do Técnico ---
export default function ModuloTecnico() {
    const { user } = useAuth();
    const [fila, setFila] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [abaAtual, setAbaAtual] = useState<'pendentes' | 'finalizados'>('pendentes');
    const [modalChamado, setModalChamado] = useState<any | null>(null);
    const [modalTratativa, setModalTratativa] = useState<any | null>(null);
    const [lightboxUrl, setLightboxUrl] = useState<string | null>(null);

    const fetchChamados = async () => {
        try {
            setLoading(true);
            const res = await api.get('/orders');
            setFila(res.data);
        } catch (error) {
            console.error("Erro ao buscar fila de chamados", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchChamados(); }, []);

    const iniciarChamado = async (id: string) => {
        try {
            await api.patch(`/orders/${id}/status`, { status: 'EM_ANDAMENTO' });
            setFila(prev => prev.map(c => c.id === id ? { ...c, status: 'EM_ANDAMENTO' } : c));
            if (modalChamado?.id === id) setModalChamado((p: any) => p ? { ...p, status: 'EM_ANDAMENTO' } : null);
        } catch (e) {
            alert('Erro ao iniciar o chamado.');
        }
    };

    const confirmarTratativa = async (status: 'FINALIZADO' | 'PENDENTE', comments: string, fotos: File[]) => {
        const chamado = modalTratativa;
        const form = new FormData();
        form.append('status', status);
        form.append('comments', comments);
        fotos.forEach(f => form.append('images', f));

        await api.patch(`/orders/${chamado.id}/status`, form);

        setFila(prev => prev.map(c => c.id === chamado.id ? { ...c, status } : c));
        setModalTratativa(null);
        setModalChamado(null);
    };

    const pendentes = fila.filter(c => c.status !== 'FINALIZADO');
    const finalizados = fila.filter(c => c.status === 'FINALIZADO');

    const getBadge = (status: string) => {
        if (status === 'ABERTO') return 'bg-red-50 text-red-700';
        if (status === 'EM_ANDAMENTO') return 'bg-amber-50 text-amber-700';
        if (status === 'PENDENTE') return 'bg-orange-50 text-orange-700';
        return 'bg-emerald-50 text-emerald-700';
    };

    return (
        <AuthGuard allowedRoles={['TECNICO', 'AUXILIAR', 'PROPRIETARIO', 'GERENTE_UNIDADE']}>
            <DashboardLayout title="Fila de Manutenção">

                {/* ABAS */}
                <div className="flex rounded-lg bg-slate-200/60 p-1 mb-6 w-max mx-auto md:mx-0">
                    <button
                        onClick={() => setAbaAtual('pendentes')}
                        className={`px-6 py-2 rounded-md text-sm font-bold transition-all ${abaAtual === 'pendentes' ? 'bg-white text-amber-500 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                    >
                        Pendentes ({pendentes.length})
                    </button>
                    <button
                        onClick={() => setAbaAtual('finalizados')}
                        className={`px-6 py-2 rounded-md text-sm font-bold transition-all ${abaAtual === 'finalizados' ? 'bg-white text-emerald-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                    >
                        Resolvidos ({finalizados.length})
                    </button>
                </div>

                {/* GRID DE CHAMADOS */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {loading ? (
                        <div className="col-span-full text-center py-12 text-slate-400">Carregando fila...</div>
                    ) : (abaAtual === 'pendentes' ? pendentes : finalizados).length === 0 ? (
                        <div className="col-span-full text-center py-12 text-slate-400">
                            {abaAtual === 'pendentes' ? 'Nenhum chamado pendente. Bom trabalho!' : 'Nenhum chamado finalizado neste período.'}
                        </div>
                    ) : (
                        (abaAtual === 'pendentes' ? pendentes : finalizados).map((chamado) => (
                            <div key={chamado.id} className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-4 hover:border-slate-300 transition-all flex flex-col">
                                <div className="flex items-center justify-between">
                                    <span className="font-mono text-xs text-slate-400 font-bold">{chamado.protocolo || chamado.id}</span>
                                    <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${getBadge(chamado.status)}`}>{chamado.status}</span>
                                </div>

                                <div className="flex gap-4 items-start flex-1">
                                    {chamado.medias?.length > 0 ? (
                                        <button onClick={() => setLightboxUrl(chamado.medias[0].url)} className="w-20 h-20 shrink-0 rounded-xl overflow-hidden border border-slate-200">
                                            <img src={chamado.medias[0].url} alt="Defeito" className="w-full h-full object-cover hover:scale-105 transition-transform" />
                                        </button>
                                    ) : (
                                        <div className="w-20 h-20 rounded-xl bg-slate-50 text-slate-400 flex items-center justify-center text-[10px] font-bold border border-slate-200 shrink-0 text-center p-2">Sem Imagem</div>
                                    )}
                                    <div className="space-y-1 min-w-0">
                                        <div className="flex items-center gap-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-wide">
                                            <MapPin className="h-3 w-3 shrink-0" /> {chamado.unidade}
                                        </div>
                                        <h3 className="font-bold text-slate-900 text-sm leading-tight">{chamado.equipment}</h3>
                                        <p className="text-xs text-slate-500 line-clamp-2 mt-1 leading-relaxed">{chamado.description}</p>
                                    </div>
                                </div>

                                {/* AÇÕES */}
                                <div className="flex items-center gap-2 pt-4 border-t border-slate-100">
                                    <button
                                        onClick={() => setModalChamado(chamado)}
                                        className="flex-1 bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 font-bold text-xs py-3 rounded-xl transition-colors flex items-center justify-center gap-1.5"
                                    >
                                        <Eye className="h-4 w-4" /> Detalhes
                                    </button>
                                    {chamado.status === 'ABERTO' && (
                                        <button onClick={() => iniciarChamado(chamado.id)} className="flex-1 bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs py-3 rounded-xl transition-all shadow-sm">
                                            Iniciar
                                        </button>
                                    )}
                                    {(chamado.status === 'EM_ANDAMENTO' || chamado.status === 'PENDENTE') && (
                                        <button onClick={() => setModalTratativa(chamado)} className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs py-3 rounded-xl transition-all shadow-sm flex items-center justify-center gap-1.5">
                                            <Check className="h-4 w-4" /> Concluir
                                        </button>
                                    )}
                                </div>
                            </div>
                        ))
                    )}
                </div>

                {/* MODAL DE DETALHES */}
                {modalChamado && (
                    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                        <div className="bg-white w-full max-w-lg rounded-2xl shadow-xl max-h-[90vh] overflow-y-auto">
                            <div className="p-6 border-b border-slate-100 flex justify-between items-start sticky top-0 bg-white rounded-t-2xl">
                                <div>
                                    <span className="font-mono text-xs font-bold text-amber-500">{modalChamado.protocolo || modalChamado.id}</span>
                                    <h2 className="text-xl font-bold text-slate-900 mt-1">{modalChamado.equipment}</h2>
                                    <p className="text-sm text-slate-500 font-medium flex items-center gap-1.5 mt-1">
                                        <MapPin className="h-4 w-4" /> {modalChamado.unidade}
                                    </p>
                                </div>
                                <button onClick={() => setModalChamado(null)} className="p-1.5 rounded-lg hover:bg-slate-100 transition-colors">
                                    <X className="h-5 w-5 text-slate-400" />
                                </button>
                            </div>

                            <div className="p-6 space-y-5">
                                <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-2">Relato do Chamado</span>
                                    <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-wrap">{modalChamado.description}</p>
                                </div>

                                {modalChamado.medias?.length > 0 && (
                                    <div>
                                        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-2">Fotos da Abertura ({modalChamado.medias.length})</span>
                                        <div className="grid grid-cols-3 gap-2">
                                            {modalChamado.medias.map((media: any, i: number) => (
                                                <button key={i} onClick={() => setLightboxUrl(media.url)} className="aspect-square rounded-xl overflow-hidden border border-slate-200 bg-slate-100">
                                                    <img src={media.url} alt={`Evidência ${i + 1}`} className="w-full h-full object-cover hover:scale-105 transition-transform" />
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {/* TIMELINE DE ATUALIZAÇÕES */}
                                <div className="border border-slate-200 bg-white p-5 rounded-2xl space-y-5 shadow-sm">
                                    <h3 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-3 flex items-center gap-2"><MessageSquare className="h-4 w-4 text-amber-500" /> Linha do tempo</h3>
                                    <div className="relative ml-2 border-l-2 border-slate-100 pl-6 space-y-6">
                                        {(modalChamado.timeline?.length ? modalChamado.timeline : [{ type: 'CREATED', comments: modalChamado.treatment?.comments || 'Chamado registrado.', status: modalChamado.status, createdAt: modalChamado.createdAt }]).map((evento: any, index: number) => (
                                            <div key={evento.id || index} className="relative bg-slate-50 border border-slate-100 rounded-xl p-4 shadow-sm">
                                                <span className="absolute -left-[31px] top-4 w-3.5 h-3.5 rounded-full bg-amber-500 ring-4 ring-white" />
                                                <div className="flex flex-wrap justify-between gap-2 mb-2">
                                                    <strong className="text-sm text-slate-800">
                                                        {evento.type === 'CREATED' ? 'Chamado aberto' : evento.type === 'ASSIGNED' ? 'Responsáveis atualizados' : evento.type === 'COMMENT' ? 'Atualização operacional' : `Status: ${evento.status}`}
                                                    </strong>
                                                    <time className="text-[10px] text-slate-400 font-medium">{new Date(evento.createdAt).toLocaleString('pt-BR')}</time>
                                                </div>
                                                
                                                {evento.actorName && (
                                                    <div className="text-[10px] text-slate-500 mb-2 flex items-center gap-1">
                                                        <User className="h-3 w-3" />
                                                        por <span className="font-semibold text-slate-700">{evento.actorName}</span> {evento.actorRole ? `(${evento.actorRole})` : ''}
                                                    </div>
                                                )}
                                                
                                                {evento.comments && (
                                                    <p className="mt-1 text-xs text-slate-700 bg-white border border-slate-100 rounded-lg p-3 whitespace-pre-wrap leading-relaxed">
                                                        {evento.comments}
                                                    </p>
                                                )}

                                                {evento.medias && evento.medias.length > 0 && (
                                                    <div className="mt-3">
                                                        <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2 flex items-center gap-1.5">
                                                            <ImageIcon className="h-3 w-3" /> Fotos anexadas
                                                        </div>
                                                        <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                                                            {evento.medias.map((media: any, i: number) => (
                                                                <button
                                                                    key={i}
                                                                    onClick={() => setLightboxUrl(media.url)}
                                                                    className="block relative aspect-square rounded-lg overflow-hidden border border-slate-200 group"
                                                                >
                                                                    <img src={media.url} alt={`Anexo ${i + 1}`} className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-300" />
                                                                    <div className="absolute inset-0 bg-slate-900/0 group-hover:bg-slate-900/10 transition-colors duration-300" />
                                                                </button>
                                                            ))}
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                {/* Ações */}
                                <div className="pt-2">
                                    {fila.find(c => c.id === modalChamado.id)?.status === 'ABERTO' && (
                                        <button onClick={() => { iniciarChamado(modalChamado.id); setModalChamado(null); }} className="w-full bg-amber-500 hover:bg-amber-600 text-white font-bold text-sm py-4 rounded-xl transition-all shadow-sm">
                                            Mudar para: Em Andamento
                                        </button>
                                    )}
                                    {['EM_ANDAMENTO', 'PENDENTE'].includes(fila.find(c => c.id === modalChamado.id)?.status) && (
                                        <button onClick={() => { setModalTratativa(modalChamado); setModalChamado(null); }} className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm py-4 rounded-xl transition-all shadow-sm flex items-center justify-center gap-2">
                                            <CheckCircle2 className="h-5 w-5" /> Registrar Tratativa / Finalizar
                                        </button>
                                    )}
                                    {fila.find(c => c.id === modalChamado.id)?.status === 'FINALIZADO' && (
                                        <div className="text-center py-3.5 text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-100 rounded-xl">
                                            Chamado solucionado e arquivado
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* MODAL DE TRATATIVA */}
                {modalTratativa && (
                    <ModalTratativa
                        chamado={modalTratativa}
                        onClose={() => setModalTratativa(null)}
                        onConfirm={confirmarTratativa}
                    />
                )}

                {/* LIGHTBOX */}
                {lightboxUrl && <Lightbox url={lightboxUrl} onClose={() => setLightboxUrl(null)} />}

            </DashboardLayout>
        </AuthGuard>
    );
}