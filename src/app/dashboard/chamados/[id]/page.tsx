'use client';

import React, { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import api from '@/services/api';
import AuthGuard from '@/components/AuthGuard';
import DashboardLayout from '@/components/DashboardLayout';
import {
    ChevronLeft, Calendar, FileText, CheckCircle2, Clock, AlertCircle,
    Wrench, Building2, User, Image as ImageIcon, X, MessageSquare, Package
} from 'lucide-react';

// --- Lightbox ---
function Lightbox({ url, onClose }: { url: string; onClose: () => void }) {
    return (
        <div className="fixed inset-0 bg-slate-900/90 z-[60] flex items-center justify-center p-4" onClick={onClose}>
            <button onClick={onClose} className="absolute top-4 right-4 bg-white/10 text-white p-2 rounded-full hover:bg-white/20 transition-colors">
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

export default function DetalheChamado() {
    const router = useRouter();
    const params = useParams();
    const id = params.id as string;

    const [chamado, setChamado] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [lightboxUrl, setLightboxUrl] = useState<string | null>(null);

    useEffect(() => {
        const fetchChamado = async () => {
            try {
                const res = await api.get(`/orders/${id}`);
                setChamado(res.data);
            } catch (error) {
                console.error("Erro ao carregar chamado:", error);
                alert("Não foi possível carregar os detalhes deste chamado.");
                router.push('/dashboard');
            } finally {
                setLoading(false);
            }
        };
        if (id) fetchChamado();
    }, [id, router]);

    if (loading) {
        return (
            <AuthGuard allowedRoles={['PROPRIETARIO', 'GERENTE_UNIDADE']}>
                <DashboardLayout title="Detalhes do Chamado">
                    <div className="flex items-center justify-center h-full">
                        <div className="text-slate-400 font-medium">Carregando detalhes...</div>
                    </div>
                </DashboardLayout>
            </AuthGuard>
        );
    }

    if (!chamado) return null;

    const statusConfig: Record<string, { label: string; icon: any; colors: string }> = {
        ABERTO: { label: 'Aberto', icon: AlertCircle, colors: 'bg-red-100 text-red-800 border-red-200' },
        EM_ANDAMENTO: { label: 'Em Andamento', icon: Clock, colors: 'bg-amber-100 text-amber-800 border-amber-200' },
        PENDENTE: { label: 'Pendente (Falta Peça)', icon: Package, colors: 'bg-orange-100 text-orange-800 border-orange-200' },
        FINALIZADO: { label: 'Finalizado', icon: CheckCircle2, colors: 'bg-emerald-100 text-emerald-800 border-emerald-200' },
    };
    const sc = statusConfig[chamado.status] || statusConfig['ABERTO'];

    return (
        <AuthGuard allowedRoles={['PROPRIETARIO', 'GERENTE_UNIDADE']}>
            <DashboardLayout title={`Chamado: ${chamado.protocolo || chamado.id}`}>
                <div className="max-w-4xl mx-auto space-y-6">

                    {/* HEADER */}
                    <div className="flex items-center justify-between">
                        <button
                            onClick={() => router.back()}
                            className="inline-flex items-center text-sm font-medium text-slate-500 hover:text-slate-900 transition-colors"
                        >
                            <ChevronLeft className="h-4 w-4 mr-1" /> Voltar
                        </button>
                        <div className={`px-4 py-1.5 rounded-full text-sm font-bold flex items-center gap-2 border ${sc.colors}`}>
                            <sc.icon className="h-4 w-4" />
                            {sc.label}
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

                        {/* COLUNA PRINCIPAL */}
                        <div className="md:col-span-2 space-y-6">

                            {/* INFORMAÇÕES DO PROBLEMA */}
                            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 space-y-5">
                                <h3 className="text-lg font-bold text-slate-900 border-b border-slate-100 pb-4">Informações do Problema</h3>
                                <div>
                                    <div className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-1 flex items-center gap-1.5">
                                        <Wrench className="h-3.5 w-3.5" /> Equipamento
                                    </div>
                                    <div className="text-slate-900 font-semibold text-lg">{chamado.equipment}</div>
                                </div>
                                <div>
                                    <div className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-1 flex items-center gap-1.5">
                                        <FileText className="h-3.5 w-3.5" /> Descrição Detalhada
                                    </div>
                                    <div className="text-slate-700 bg-slate-50 p-4 rounded-xl whitespace-pre-wrap text-sm border border-slate-100 leading-relaxed">
                                        {chamado.description}
                                    </div>
                                </div>
                            </div>

                            {/* FOTOS DA ABERTURA */}
                            {chamado.medias?.length > 0 && (
                                <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 space-y-4">
                                    <h3 className="text-lg font-bold text-slate-900 border-b border-slate-100 pb-4 flex items-center gap-2">
                                        <ImageIcon className="h-5 w-5 text-slate-400" />
                                        Evidências da Abertura
                                    </h3>
                                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                                        {chamado.medias.map((media: any, index: number) => (
                                            <button
                                                key={index}
                                                onClick={() => setLightboxUrl(media.url)}
                                                className="block relative aspect-square rounded-xl overflow-hidden border border-slate-200 group"
                                            >
                                                <img src={media.url} alt={`Evidência ${index + 1}`} className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-300" />
                                                <div className="absolute inset-0 bg-slate-900/0 group-hover:bg-slate-900/20 transition-colors duration-300" />
                                                <div className="absolute bottom-2 left-2 bg-slate-900/70 text-white text-[10px] px-2 py-0.5 rounded-full font-medium backdrop-blur-sm">
                                                    {media.provider}
                                                </div>
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* TRATATIVA DO TÉCNICO */}
                            {chamado.treatment && (
                                <div className="bg-white rounded-2xl shadow-sm border border-amber-200 p-6 space-y-4">
                                    <h3 className="text-lg font-bold text-slate-900 border-b border-amber-100 pb-4 flex items-center gap-2">
                                        <MessageSquare className="h-5 w-5 text-amber-500" />
                                        Tratativa do Técnico
                                    </h3>
                                    <div className="bg-amber-50 p-4 rounded-xl text-sm text-slate-700 leading-relaxed whitespace-pre-wrap border border-amber-100">
                                        {chamado.treatment.comments}
                                    </div>
                                    {chamado.treatment.medias?.length > 0 && (
                                        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                                            {chamado.treatment.medias.map((media: any, index: number) => (
                                                <button
                                                    key={index}
                                                    onClick={() => setLightboxUrl(media.url)}
                                                    className="block relative aspect-square rounded-xl overflow-hidden border border-amber-200 group"
                                                >
                                                    <img src={media.url} alt={`Tratativa ${index + 1}`} className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-300" />
                                                    <div className="absolute inset-0 bg-slate-900/0 group-hover:bg-slate-900/20 transition-colors duration-300" />
                                                </button>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>

                        {/* COLUNA LATERAL - METADADOS */}
                        <div className="space-y-6">
                            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 space-y-5">
                                <h3 className="text-lg font-bold text-slate-900 border-b border-slate-100 pb-4">Metadados</h3>

                                <div>
                                    <div className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-1 flex items-center gap-1.5">
                                        <AlertCircle className="h-3.5 w-3.5" /> Prioridade
                                    </div>
                                    <span className={`inline-block px-2.5 py-1 rounded text-xs font-bold ${chamado.priority === 'Alta' ? 'bg-red-50 text-red-700' : chamado.priority === 'Média' ? 'bg-amber-50 text-amber-700' : 'bg-slate-100 text-slate-700'}`}>
                                        {chamado.priority}
                                    </span>
                                </div>

                                <div>
                                    <div className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-1 flex items-center gap-1.5">
                                        <Building2 className="h-3.5 w-3.5" /> Unidade
                                    </div>
                                    <div className="text-slate-900 font-medium">{chamado.unidade}</div>
                                </div>

                                <div>
                                    <div className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-1 flex items-center gap-1.5">
                                        <User className="h-3.5 w-3.5" /> Reportado por
                                    </div>
                                    <div className="text-slate-900 font-medium font-mono text-sm">{chamado.createdBy}</div>
                                </div>

                                <div>
                                    <div className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-1 flex items-center gap-1.5">
                                        <Calendar className="h-3.5 w-3.5" /> Data de Abertura
                                    </div>
                                    <div className="text-slate-900 font-medium text-sm">{new Date(chamado.createdAt).toLocaleString()}</div>
                                </div>

                                {chamado.closedAt && (
                                    <div>
                                        <div className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-1 flex items-center gap-1.5">
                                            <Calendar className="h-3.5 w-3.5" /> Data de Fechamento
                                        </div>
                                        <div className="text-slate-900 font-medium text-sm">{new Date(chamado.closedAt).toLocaleString()}</div>
                                    </div>
                                )}
                            </div>
                        </div>

                    </div>
                </div>

                {/* LIGHTBOX */}
                {lightboxUrl && <Lightbox url={lightboxUrl} onClose={() => setLightboxUrl(null)} />}

            </DashboardLayout>
        </AuthGuard>
    );
}
