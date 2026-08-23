'use client';

import { useEffect, useState } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import AuthGuard from '@/components/AuthGuard';
import api from '@/services/api';
import { useAuth } from '@/contexts/AuthContext';
import { BarChart3, RefreshCw, FileSpreadsheet, FileText } from 'lucide-react';
import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

const processamento_formatarLista = (data: Record<string, number> = {}) => Object.entries(data).sort((a, b) => b[1] - a[1]);

export default function RelatoriosPage() {
    const { user } = useAuth();
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [report, setReport] = useState<any>(null);
    const [loading, setLoading] = useState(false);

    const inputClasses = "border border-slate-200 rounded-xl px-3 py-2 bg-slate-50 focus:border-amber-500 focus:outline-none";

    const processamento_carregarRelatorio = async () => {
        setLoading(true);
        try { 
            setReport((await api.get('/reports', { params: { startDate: startDate || undefined, endDate: endDate || undefined } })).data); 
        }
        catch (error) { console.error(error); alert('Não foi possível carregar o relatório.'); }
        finally { setLoading(false); }
    };
    
    useEffect(() => { 
        if (user?.tenantId) processamento_carregarRelatorio(); 
    }, [user?.tenantId]);

    const processamento_renderizarRanking = (title: string, values: Record<string, number>) => (
        <div className="bg-white rounded-2xl border border-slate-200 p-5">
            <h3 className="font-bold mb-4">{title}</h3>
            <div className="space-y-3">
                {processamento_formatarLista(values).slice(0, 8).map(([label, value]) => (
                    <div key={label}>
                        <div className="flex justify-between text-sm mb-1">
                            <span className="truncate pr-4">{label}</span>
                            <strong>{value}</strong>
                        </div>
                        <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                            <div className="h-full bg-amber-500 rounded-full" style={{ width: `${Math.max(8, report?.total ? value / report.total * 100 : 0)}%` }} />
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );

    const exportarExcel = () => {
        if (!report) return;
        
        const wb = XLSX.utils.book_new();
        
        // Resumo
        const wsResumo = XLSX.utils.json_to_sheet([
            { Métrica: 'Total de Ocorrências', Valor: report.total },
            { Métrica: 'Pendentes', Valor: report.pending },
            { Métrica: 'Tempo Início Médio (min)', Valor: report.averageMinutesToStart },
            { Métrica: 'Tempo Conclusão Média (min)', Valor: report.averageMinutesToResolve },
        ]);
        XLSX.utils.book_append_sheet(wb, wsResumo, 'Resumo');
        
        // Por Unidade
        const wsUnidade = XLSX.utils.json_to_sheet(
            processamento_formatarLista(report.byUnit).map(([Nome, Quantidade]) => ({ Unidade: Nome, Ocorrências: Quantidade }))
        );
        XLSX.utils.book_append_sheet(wb, wsUnidade, 'Por Unidade');
        
        // Por Equipamento
        const wsEquipamento = XLSX.utils.json_to_sheet(
            processamento_formatarLista(report.byEquipment).map(([Nome, Quantidade]) => ({ Equipamento: Nome, Ocorrências: Quantidade }))
        );
        XLSX.utils.book_append_sheet(wb, wsEquipamento, 'Por Equipamento');
        
        // Por Técnico
        const wsTecnico = XLSX.utils.json_to_sheet(
            processamento_formatarLista(report.byTechnician).map(([Nome, Quantidade]) => ({ Técnico: Nome, Ocorrências: Quantidade }))
        );
        XLSX.utils.book_append_sheet(wb, wsTecnico, 'Por Técnico');
        
        XLSX.writeFile(wb, `relatorio-elios-${new Date().toISOString().split('T')[0]}.xlsx`);
    };

    const exportarPdf = () => {
        if (!report) return;
        
        const doc = new jsPDF();
        
        doc.setFontSize(20);
        doc.text('ELIOS - Relatório Operacional', 14, 22);
        
        doc.setFontSize(11);
        doc.setTextColor(100);
        const periodText = (startDate || endDate) 
            ? `Período: ${startDate || 'Sempre'} até ${endDate || 'Sempre'}`
            : 'Período: Todo o histórico';
        doc.text(periodText, 14, 30);
        
        doc.setFontSize(14);
        doc.setTextColor(0);
        doc.text('Resumo', 14, 45);
        
        autoTable(doc, {
            startY: 50,
            head: [['Métrica', 'Valor']],
            body: [
                ['Total de Ocorrências', report.total],
                ['Pendentes', report.pending],
                ['Tempo Início Médio (min)', report.averageMinutesToStart],
                ['Tempo Conclusão Média (min)', report.averageMinutesToResolve],
            ],
        });
        
        doc.text('Por Estabelecimento (Top 8)', 14, (doc as any).lastAutoTable.finalY + 15);
        autoTable(doc, {
            startY: (doc as any).lastAutoTable.finalY + 20,
            head: [['Estabelecimento', 'Ocorrências']],
            body: processamento_formatarLista(report.byUnit).slice(0, 8),
        });
        
        doc.addPage();
        
        doc.text('Por Equipamento (Top 8)', 14, 20);
        autoTable(doc, {
            startY: 25,
            head: [['Equipamento', 'Ocorrências']],
            body: processamento_formatarLista(report.byEquipment).slice(0, 8),
        });
        
        doc.text('Por Técnico', 14, (doc as any).lastAutoTable.finalY + 15);
        autoTable(doc, {
            startY: (doc as any).lastAutoTable.finalY + 20,
            head: [['Técnico', 'Ocorrências']],
            body: processamento_formatarLista(report.byTechnician),
        });
        
        doc.save(`relatorio-elios-${new Date().toISOString().split('T')[0]}.pdf`);
    };

    return (
        <AuthGuard allowedRoles={['PROPRIETARIO']}>
            <DashboardLayout title="Relatórios Operacionais">
                <div className="space-y-6">
                    <div className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-wrap justify-between items-end gap-4">
                        <div className="flex flex-wrap gap-4 items-end">
                            <div>
                                <label className="block text-xs font-bold uppercase text-slate-500 mb-1">De</label>
                                <input type="date" value={startDate} onChange={e => setStartDate(e.target.value)} className={inputClasses} />
                            </div>
                            <div>
                                <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Até</label>
                                <input type="date" value={endDate} onChange={e => setEndDate(e.target.value)} className={inputClasses} />
                            </div>
                            <button onClick={processamento_carregarRelatorio} className="bg-slate-900 hover:bg-slate-800 text-white rounded-xl px-4 py-2 flex gap-2 items-center transition-colors">
                                <RefreshCw className="h-4 w-4" /> Atualizar
                            </button>
                        </div>
                        <div className="flex flex-wrap gap-3">
                            <button onClick={exportarExcel} disabled={!report || loading} className="border border-green-600 text-green-700 hover:bg-green-50 disabled:opacity-50 disabled:cursor-not-allowed rounded-xl px-4 py-2 flex gap-2 items-center font-bold text-sm transition-colors">
                                <FileSpreadsheet className="h-4 w-4" /> Exportar Excel
                            </button>
                            <button onClick={exportarPdf} disabled={!report || loading} className="border border-rose-600 text-rose-700 hover:bg-rose-50 disabled:opacity-50 disabled:cursor-not-allowed rounded-xl px-4 py-2 flex gap-2 items-center font-bold text-sm transition-colors">
                                <FileText className="h-4 w-4" /> Exportar PDF
                            </button>
                        </div>
                    </div>
                    
                    {loading || !report ? (
                        <div className="p-12 text-center text-slate-500">Carregando indicadores...</div>
                    ) : (
                        <>
                            <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
                                {[
                                    ['Ocorrências', report.total], 
                                    ['Pendentes', report.pending], 
                                    ['Início médio', `${report.averageMinutesToStart} min`], 
                                    ['Conclusão média', `${report.averageMinutesToResolve} min`], 
                                    ['Equipamentos', Object.keys(report.byEquipment || {}).length]
                                ].map(([label, value]) => (
                                    <div key={String(label)} className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
                                        <div className="text-xs uppercase font-bold text-slate-400">{label}</div>
                                        <div className="text-2xl font-black text-slate-900 mt-2">{value}</div>
                                    </div>
                                ))}
                            </div>
                            <div className="grid lg:grid-cols-2 gap-6">
                                {processamento_renderizarRanking('Ocorrências por estabelecimento', report.byUnit)}
                                {processamento_renderizarRanking('Ocorrências por equipamento', report.byEquipment)}
                                {processamento_renderizarRanking('Por status', report.byStatus)}
                                {processamento_renderizarRanking('Por prioridade', report.byPriority)}
                                {processamento_renderizarRanking('Por técnico', report.byTechnician)}
                                {processamento_renderizarRanking('Por auxiliar', report.byAssistant)}
                            </div>
                            <div className="bg-amber-50 border border-amber-100 rounded-2xl p-5 text-sm text-amber-900 flex gap-3">
                                <BarChart3 className="h-5 w-5 shrink-0" />
                                Use os rankings para identificar estabelecimentos e equipamentos com maior recorrência, além de gargalos de atendimento e chamados sem responsável atribuído.
                            </div>
                        </>
                    )}
                </div>
            </DashboardLayout>
        </AuthGuard>
    );
}
