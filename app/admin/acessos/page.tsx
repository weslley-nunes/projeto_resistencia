'use client';

import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useEffect, useState, useMemo } from 'react';
import Link from 'next/link';
import * as XLSX from 'xlsx';
import {
    ArrowLeft,
    Mail,
    Clock,
    AlertTriangle,
    CheckCircle2,
    Users,
    MapPin,
    Search,
    Send,
    Loader2,
    FileSpreadsheet,
    UserX,
    CheckSquare,
    Square,
    Info
} from 'lucide-react';

type AlertBucket = 'active' | '7d' | '15d' | '30d' | 'never';

interface AccessRecord {
    id: string;
    name: string | null;
    email: string | null;
    city: string | null;
    sre: string | null;
    school: string | null;
    edition: string;
    status: string;
    lastAccessAt: string | null;
    daysSinceAccess: number | null;
    accessCount: number;
    completedNodesCount: number;
    lastAlertSentAt: string | null;
    lastAlertPeriod: string | null;
    alertBucket: AlertBucket;
}

const ALERT_PERIODS: {
    id: AlertBucket;
    label: string;
    range: string;
    badgeClass: string;
    cardClass: string;
    defaultSubject: string;
    defaultMessage: string;
}[] = [
    {
        id: 'active',
        label: 'Ativos Recentes',
        range: '0 a 6 dias',
        badgeClass: 'bg-green-100 text-green-700',
        cardClass: 'border-green-200 bg-green-50/50',
        defaultSubject: 'Projeto Resistência — Parabéns pelo seu engajamento!',
        defaultMessage: 'Olá, {nome}!\n\nVimos que você está acessando regularmente o AVA do Projeto Resistência. Continue avançando nas trilhas!\n\nAcesse: https://projetoresistencia.com.br/dashboard'
    },
    {
        id: '7d',
        label: 'Alerta Leve',
        range: '7 a 14 dias sem acesso',
        badgeClass: 'bg-yellow-100 text-yellow-800',
        cardClass: 'border-yellow-300 bg-yellow-50/60',
        defaultSubject: 'Projeto Resistência — Sentimos sua falta no AVA!',
        defaultMessage: 'Olá, {nome}!\n\nNotamos que faz mais de 7 dias desde o seu último acesso ao Ambiente Virtual do Projeto Resistência.\n\nLembramos que estamos no Período de Recuperação e você pode retomar suas atividades ou substituir tarefas passadas pela Trilha de Podcast.\n\nAcesse agora: https://projetoresistencia.com.br/login'
    },
    {
        id: '15d',
        label: 'Alerta Moderado',
        range: '15 a 29 dias sem acesso',
        badgeClass: 'bg-orange-100 text-orange-800',
        cardClass: 'border-orange-300 bg-orange-50/70',
        defaultSubject: 'Atenção: Atividades pendentes e Recuperação no Projeto Resistência',
        defaultMessage: 'Olá, {nome}!\n\nIdentificamos que você está há mais de 15 dias sem acessar o AVA do Projeto Resistência.\n\nNão deixe acumular! Aproveite o Período de Recuperação aberto (Trilha de Podcast e Relatório de Atividade Prática) para ficar em dia com sua certificação.\n\nEntre agora: https://projetoresistencia.com.br/dashboard/recuperacao'
    },
    {
        id: '30d',
        label: 'Alerta Crítico',
        range: '30+ dias sem acesso',
        badgeClass: 'bg-red-100 text-red-700',
        cardClass: 'border-red-300 bg-red-50/70',
        defaultSubject: 'URGENTE: Risco de desligamento — Retome o Projeto Resistência',
        defaultMessage: 'Olá, {nome}!\n\nVocê está há mais de 30 dias sem acessar a plataforma do Projeto Resistência.\n\nPara não perder sua vaga e garantir sua certificação de 225h, acesse imediatamente o espaço de Recuperação e regularize suas atividades.\n\nAcesse: https://projetoresistencia.com.br/dashboard/recuperacao\nDúvidas: anctur@uft.edu.br'
    },
    {
        id: 'never',
        label: 'Nunca Acessou',
        range: 'Primeiro acesso pendente',
        badgeClass: 'bg-purple-100 text-purple-800',
        cardClass: 'border-purple-300 bg-purple-50/60',
        defaultSubject: 'Bem-vindo(a) ao Projeto Resistência — Faça seu 1º acesso!',
        defaultMessage: 'Olá, {nome}!\n\nSua inscrição no Projeto Resistência está cadastrada, mas ainda não registramos seu primeiro acesso ao Ambiente Virtual.\n\nAcesse com seu e-mail cadastrado para iniciar sua jornada:\nhttps://projetoresistencia.com.br/login'
    }
];

export default function AdminAccessReportPage() {
    const { data: session, status } = useSession();
    const router = useRouter();

    const [loading, setLoading] = useState(true);
    const [records, setRecords] = useState<AccessRecord[]>([]);
    const [smtpConfigured, setSmtpConfigured] = useState(false);

    // Filters
    const [bucketFilter, setBucketFilter] = useState<AlertBucket | 'ALL' | 'INACTIVE'>('INACTIVE');
    const [cityFilter, setCityFilter] = useState('');
    const [searchTerm, setSearchTerm] = useState('');

    // Selection & Email Modal
    const [selectedIds, setSelectedIds] = useState<string[]>([]);
    const [showEmailModal, setShowEmailModal] = useState(false);
    const [emailSubject, setEmailSubject] = useState(ALERT_PERIODS[1].defaultSubject);
    const [emailMessage, setEmailMessage] = useState(ALERT_PERIODS[1].defaultMessage);
    const [sending, setSending] = useState(false);
    const [sendResult, setSendResult] = useState<string | null>(null);

    useEffect(() => {
        if (status === 'unauthenticated') {
            router.push('/');
        } else if (status === 'authenticated') {
            // @ts-ignore
            if (session.user?.role !== 'ADMIN') {
                router.push('/dashboard');
            } else {
                fetchReport();
            }
        }
    }, [status, session, router]);

    const fetchReport = async () => {
        try {
            const res = await fetch('/api/admin/access-report');
            if (res.ok) {
                const data = await res.json();
                setRecords(data.report || []);
                setSmtpConfigured(Boolean(data.smtpConfigured));
            }
        } catch (err) {
            console.error('Failed to fetch access report:', err);
        } finally {
            setLoading(false);
        }
    };

    const counts = useMemo(() => {
        const c = { active: 0, '7d': 0, '15d': 0, '30d': 0, never: 0 };
        records.forEach(r => {
            c[r.alertBucket]++;
        });
        return c;
    }, [records]);

    // City Inactivity Map
    const cityMap = useMemo(() => {
        const map = new Map<string, { city: string; active: number; d7: number; d15: number; d30: number; never: number; total: number }>();
        records.forEach(r => {
            const cityName = r.city || 'Não informado';
            if (!map.has(cityName)) {
                map.set(cityName, { city: cityName, active: 0, d7: 0, d15: 0, d30: 0, never: 0, total: 0 });
            }
            const entry = map.get(cityName)!;
            entry.total++;
            if (r.alertBucket === 'active') entry.active++;
            else if (r.alertBucket === '7d') entry.d7++;
            else if (r.alertBucket === '15d') entry.d15++;
            else if (r.alertBucket === '30d') entry.d30++;
            else entry.never++;
        });
        return Array.from(map.values()).sort((a, b) => (b.d15 + b.d30 + b.never) - (a.d15 + a.d30 + a.never));
    }, [records]);

    const filteredRecords = useMemo(() => {
        return records.filter(r => {
            if (bucketFilter === 'INACTIVE' && r.alertBucket === 'active') return false;
            if (bucketFilter !== 'ALL' && bucketFilter !== 'INACTIVE' && r.alertBucket !== bucketFilter) return false;
            if (cityFilter && (r.city || 'Não informado') !== cityFilter) return false;
            if (searchTerm) {
                const q = searchTerm.toLowerCase();
                if (!r.name?.toLowerCase().includes(q) && !r.email?.toLowerCase().includes(q)) return false;
            }
            return true;
        });
    }, [records, bucketFilter, cityFilter, searchTerm]);

    const toggleSelect = (id: string) => {
        setSelectedIds(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);
    };

    const selectAllFiltered = () => {
        const allFilteredIds = filteredRecords.filter(r => r.email).map(r => r.id);
        const allSelected = allFilteredIds.length > 0 && allFilteredIds.every(id => selectedIds.includes(id));
        if (allSelected) {
            setSelectedIds([]);
        } else {
            setSelectedIds(allFilteredIds);
        }
    };

    const openAlertModalFor = (ids: string[], periodHint: AlertBucket = '7d') => {
        const preset = ALERT_PERIODS.find(p => p.id === periodHint) || ALERT_PERIODS[1];
        setSelectedIds(ids);
        setEmailSubject(preset.defaultSubject);
        setEmailMessage(preset.defaultMessage);
        setSendResult(null);
        setShowEmailModal(true);
    };

    const handleSendAlerts = async (e: React.FormEvent) => {
        e.preventDefault();
        setSending(true);
        setSendResult(null);

        try {
            const period = bucketFilter !== 'ALL' && bucketFilter !== 'INACTIVE' ? bucketFilter : 'custom';
            const res = await fetch('/api/admin/access-alerts', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    userIds: selectedIds,
                    period,
                    subject: emailSubject,
                    message: emailMessage,
                }),
            });

            const data = await res.json();
            if (res.ok) {
                setSendResult(`Sucesso: ${data.sentCount} e-mail(s) enviado(s)${data.failedCount ? `, ${data.failedCount} falha(s)` : ''}.`);
                fetchReport();
            } else {
                setSendResult(`Aviso: ${data.error}`);
            }
        } catch {
            setSendResult('Erro de conexão ao tentar enviar e-mails.');
        } finally {
            setSending(false);
        }
    };

    const handleExportExcel = () => {
        const rows = filteredRecords.map(r => ({
            Nome: r.name || '',
            Email: r.email || '',
            Municipio: r.city || '',
            SRE: r.sre || '',
            Etapa: r.edition === 'ETAPA_2' ? 'Etapa II' : 'Etapa I',
            Status: r.status,
            Ultimo_Acesso: r.lastAccessAt ? new Date(r.lastAccessAt).toLocaleString('pt-BR') : 'Nunca acessou',
            Dias_Sem_Acessar: r.daysSinceAccess ?? 'Nunca',
            Total_Acessos: r.accessCount,
            Etapas_Concluidas: r.completedNodesCount,
            Faixa_Alerta: ALERT_PERIODS.find(p => p.id === r.alertBucket)?.label || r.alertBucket,
            Ultimo_Alerta_Enviado: r.lastAlertSentAt ? new Date(r.lastAlertSentAt).toLocaleString('pt-BR') : '-',
        }));

        const ws = XLSX.utils.json_to_sheet(rows);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, 'Relatorio_Acessos');
        XLSX.writeFile(wb, `relatorio_acessos_${new Date().toISOString().slice(0, 10)}.xlsx`);
    };

    const mailtoBccHref = useMemo(() => {
        const emails = records
            .filter(r => selectedIds.includes(r.id) && r.email)
            .map(r => r.email!)
            .join(',');
        return `mailto:?bcc=${encodeURIComponent(emails)}&subject=${encodeURIComponent(emailSubject)}&body=${encodeURIComponent(emailMessage.replace(/\{nome\}/gi, 'Cursista'))}`;
    }, [records, selectedIds, emailSubject, emailMessage]);

    if (loading) {
        return <div className="min-h-screen flex items-center justify-center bg-gray-50 text-brand-secondary">Carregando relatório de acessos...</div>;
    }

    return (
        <div className="min-h-screen bg-gray-50 p-6 md:p-10 font-sans">
            <div className="max-w-7xl mx-auto space-y-8">
                {/* Top Nav */}
                <div className="flex flex-wrap justify-between items-center bg-white p-4 rounded-2xl shadow-sm border border-gray-100 gap-4">
                    <Link href="/admin" className="flex items-center gap-2 text-gray-600 hover:text-brand-primary transition font-medium">
                        <ArrowLeft size={20} />
                        Voltar ao Painel de Gestão
                    </Link>
                    <div className="flex items-center gap-3">
                        <button
                            onClick={handleExportExcel}
                            className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-xl flex items-center gap-2 font-bold text-sm transition shadow-sm"
                        >
                            <FileSpreadsheet size={16} />
                            Exportar Excel
                        </button>
                        <button
                            onClick={() => openAlertModalFor(selectedIds, bucketFilter !== 'ALL' && bucketFilter !== 'INACTIVE' ? bucketFilter : '7d')}
                            disabled={selectedIds.length === 0}
                            className="bg-brand-primary hover:bg-brand-primary/90 disabled:opacity-40 text-white px-5 py-2 rounded-xl flex items-center gap-2 font-bold text-sm transition shadow-sm"
                        >
                            <Mail size={16} />
                            Enviar Alerta ({selectedIds.length})
                        </button>
                    </div>
                </div>

                {/* Header */}
                <div>
                    <h1 className="text-3xl font-extrabold text-brand-secondary flex items-center gap-3">
                        <Clock className="text-brand-primary" size={32} />
                        Relatório de Acessos & Mapa de Inatividade
                    </h1>
                    <p className="text-gray-500 mt-1">
                        Acompanhe a frequência de acesso de cada cursista, identifique quem está sem acessar por período e dispare alertas por e-mail.
                    </p>
                </div>

                {/* Períodos de Alerta Definidos */}
                <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                    {ALERT_PERIODS.map((period) => {
                        const isSelected = bucketFilter === period.id;
                        return (
                            <button
                                key={period.id}
                                onClick={() => setBucketFilter(isSelected ? 'ALL' : period.id)}
                                className={`p-5 rounded-2xl border-2 text-left transition ${
                                    isSelected ? 'ring-2 ring-brand-primary shadow-md ' + period.cardClass : period.cardClass + ' hover:shadow-sm'
                                }`}
                            >
                                <span className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-extrabold uppercase ${period.badgeClass}`}>
                                    {period.label}
                                </span>
                                <p className="text-3xl font-extrabold text-brand-secondary mt-2">{counts[period.id]}</p>
                                <p className="text-xs text-gray-600 font-medium mt-0.5">{period.range}</p>
                            </button>
                        );
                    })}
                </div>

                {/* Mapa Visual de Inatividade por Município */}
                <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <h2 className="text-lg font-bold text-brand-secondary flex items-center gap-2">
                            <MapPin className="text-brand-primary" size={20} />
                            Mapa de Inatividade por Município
                        </h2>
                        <div className="flex flex-wrap gap-3 text-xs text-gray-500">
                            <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-green-500" /> Ativos</span>
                            <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-yellow-400" /> 7–14d</span>
                            <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-orange-500" /> 15–29d</span>
                            <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-red-500" /> 30+d</span>
                            <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-purple-500" /> Nunca acessou</span>
                        </div>
                    </div>

                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {cityMap.map(item => {
                            const inactiveTotal = item.d7 + item.d15 + item.d30 + item.never;
                            const activeCity = cityFilter === item.city;
                            return (
                                <button
                                    key={item.city}
                                    onClick={() => setCityFilter(activeCity ? '' : item.city)}
                                    className={`p-4 rounded-2xl border text-left transition ${
                                        activeCity ? 'border-brand-primary bg-amber-50/40 ring-2 ring-brand-primary/30' : 'border-gray-200 hover:border-gray-300 bg-gray-50/50'
                                    }`}
                                >
                                    <div className="flex justify-between items-center mb-2">
                                        <span className="font-bold text-sm text-brand-secondary">{item.city}</span>
                                        <span className="text-xs font-bold text-red-600">{inactiveTotal} em alerta / {item.total}</span>
                                    </div>
                                    <div className="w-full h-3 rounded-full bg-gray-200 overflow-hidden flex">
                                        {item.active > 0 && <div style={{ width: `${(item.active / item.total) * 100}%` }} className="bg-green-500" title={`Ativos: ${item.active}`} />}
                                        {item.d7 > 0 && <div style={{ width: `${(item.d7 / item.total) * 100}%` }} className="bg-yellow-400" title={`7-14d: ${item.d7}`} />}
                                        {item.d15 > 0 && <div style={{ width: `${(item.d15 / item.total) * 100}%` }} className="bg-orange-500" title={`15-29d: ${item.d15}`} />}
                                        {item.d30 > 0 && <div style={{ width: `${(item.d30 / item.total) * 100}%` }} className="bg-red-500" title={`30+d: ${item.d30}`} />}
                                        {item.never > 0 && <div style={{ width: `${(item.never / item.total) * 100}%` }} className="bg-purple-500" title={`Nunca: ${item.never}`} />}
                                    </div>
                                </button>
                            );
                        })}
                    </div>
                </div>

                {/* Filtros & Ação em Massa */}
                <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex flex-col md:flex-row gap-4 items-center justify-between">
                    <div className="flex flex-wrap gap-3 items-center w-full md:w-auto">
                        <div className="relative flex-1 md:w-72">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                            <input
                                type="text"
                                placeholder="Buscar nome ou e-mail..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="pl-10 pr-4 py-2 w-full rounded-xl border border-gray-200 text-sm outline-none focus:ring-2 focus:ring-brand-primary/40"
                            />
                        </div>
                        <select
                            value={bucketFilter}
                            onChange={(e) => setBucketFilter(e.target.value as any)}
                            className="px-4 py-2 rounded-xl border border-gray-200 text-sm bg-white"
                        >
                            <option value="INACTIVE">Todos em Alerta (Sem acesso recente)</option>
                            <option value="ALL">Todos os Cursistas</option>
                            <option value="7d">7 a 14 dias (Alerta Leve)</option>
                            <option value="15d">15 a 29 dias (Alerta Moderado)</option>
                            <option value="30d">30+ dias (Alerta Crítico)</option>
                            <option value="never">Nunca Acessou</option>
                            <option value="active">Ativos (0 a 6 dias)</option>
                        </select>
                        {cityFilter && (
                            <button onClick={() => setCityFilter('')} className="px-3 py-1.5 rounded-lg bg-amber-100 text-amber-800 text-xs font-bold">
                                Cidade: {cityFilter} ✕
                            </button>
                        )}
                    </div>

                    <button
                        onClick={selectAllFiltered}
                        className="px-4 py-2 rounded-xl border border-gray-200 hover:bg-gray-50 text-xs font-bold text-gray-700 flex items-center gap-2 shrink-0"
                    >
                        <CheckSquare size={16} />
                        Selecionar Todos Filtrados ({filteredRecords.length})
                    </button>
                </div>

                {/* Tabela de Acessos */}
                <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead className="bg-gray-50 text-gray-500 text-xs uppercase font-bold">
                                <tr>
                                    <th className="px-4 py-4 w-10">Sel.</th>
                                    <th className="px-4 py-4">Cursista / E-mail</th>
                                    <th className="px-4 py-4">Local / SRE</th>
                                    <th className="px-4 py-4">Último Acesso</th>
                                    <th className="px-4 py-4">Período / Alerta</th>
                                    <th className="px-4 py-4">Último E-mail</th>
                                    <th className="px-4 py-4 text-right">Ação</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100 text-sm">
                                {filteredRecords.map((r) => {
                                    const periodMeta = ALERT_PERIODS.find(p => p.id === r.alertBucket)!;
                                    const checked = selectedIds.includes(r.id);
                                    return (
                                        <tr key={r.id} className="hover:bg-gray-50 transition">
                                            <td className="px-4 py-4">
                                                <button onClick={() => toggleSelect(r.id)} className="text-gray-500 hover:text-brand-primary">
                                                    {checked ? <CheckSquare size={18} className="text-brand-primary" /> : <Square size={18} />}
                                                </button>
                                            </td>
                                            <td className="px-4 py-4">
                                                <p className="font-bold text-gray-800">{r.name || 'Sem nome'}</p>
                                                <p className="text-xs text-gray-500">{r.email || 'Sem e-mail'}</p>
                                            </td>
                                            <td className="px-4 py-4">
                                                <p className="text-gray-800">{r.city || '-'}</p>
                                                <p className="text-xs text-gray-500">{r.sre || (r.edition === 'ETAPA_2' ? 'Etapa II' : 'Etapa I')}</p>
                                            </td>
                                            <td className="px-4 py-4">
                                                {r.lastAccessAt ? (
                                                    <>
                                                        <p className="font-medium text-gray-800">
                                                            {new Date(r.lastAccessAt).toLocaleDateString('pt-BR')}
                                                        </p>
                                                        <p className="text-xs text-gray-500">
                                                            Há {r.daysSinceAccess} dia(s) • {r.completedNodesCount} etapas
                                                        </p>
                                                    </>
                                                ) : (
                                                    <span className="inline-flex items-center gap-1 text-xs font-bold text-purple-700">
                                                        <UserX size={14} /> Nunca acessou
                                                    </span>
                                                )}
                                            </td>
                                            <td className="px-4 py-4">
                                                <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${periodMeta.badgeClass}`}>
                                                    {periodMeta.label}
                                                </span>
                                            </td>
                                            <td className="px-4 py-4 text-xs text-gray-500">
                                                {r.lastAlertSentAt
                                                    ? new Date(r.lastAlertSentAt).toLocaleDateString('pt-BR')
                                                    : 'Nenhum'}
                                            </td>
                                            <td className="px-4 py-4 text-right">
                                                <button
                                                    onClick={() => openAlertModalFor([r.id], r.alertBucket)}
                                                    disabled={!r.email}
                                                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-brand-primary/10 text-brand-primary hover:bg-brand-primary hover:text-white text-xs font-bold transition disabled:opacity-40"
                                                >
                                                    <Mail size={14} />
                                                    Alertar
                                                </button>
                                            </td>
                                        </tr>
                                    );
                                })}
                                {filteredRecords.length === 0 && (
                                    <tr>
                                        <td colSpan={7} className="px-6 py-12 text-center text-gray-400">
                                            Nenhum cursista encontrado neste filtro.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            {/* Modal de Envio de Alerta por E-mail */}
            {showEmailModal && (
                <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
                    <div className="bg-white rounded-3xl max-w-2xl w-full p-6 md:p-8 shadow-2xl space-y-5">
                        <div className="flex justify-between items-center border-b pb-3">
                            <h3 className="text-xl font-bold text-brand-secondary flex items-center gap-2">
                                <Mail className="text-brand-primary" size={22} />
                                Enviar Alerta por E-mail ({selectedIds.length} cursista{selectedIds.length > 1 ? 's' : ''})
                            </h3>
                            <button onClick={() => setShowEmailModal(false)} className="text-gray-400 hover:text-gray-700 font-bold text-lg">✕</button>
                        </div>

                        {!smtpConfigured && (
                            <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 text-xs text-amber-900 flex items-start gap-2.5">
                                <Info size={18} className="shrink-0 mt-0.5 text-amber-600" />
                                <div>
                                    <p className="font-bold">SMTP automático ainda não configurado no <code>.env</code> do servidor.</p>
                                    <p className="mt-1">
                                        Para envio automático pelo sistema, adicione <code>SMTP_HOST</code>, <code>SMTP_PORT</code>, <code>SMTP_USER</code>, <code>SMTP_PASS</code> e <code>SMTP_FROM</code> no <code>.env</code>. Enquanto isso, você também pode usar o botão <strong>Abrir no E-mail (BCC)</strong> abaixo.
                                    </p>
                                </div>
                            </div>
                        )}

                        <form onSubmit={handleSendAlerts} className="space-y-4">
                            <div>
                                <label className="block text-xs font-bold text-gray-600 mb-1">Assunto do E-mail</label>
                                <input
                                    type="text"
                                    required
                                    value={emailSubject}
                                    onChange={(e) => setEmailSubject(e.target.value)}
                                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm outline-none focus:ring-2 focus:ring-brand-primary/40"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-gray-600 mb-1">
                                    Mensagem (use <code>{'{nome}'}</code> para personalizar com o nome de cada cursista)
                                </label>
                                <textarea
                                    required
                                    value={emailMessage}
                                    onChange={(e) => setEmailMessage(e.target.value)}
                                    className="w-full p-4 rounded-xl border border-gray-200 text-sm h-44 resize-y outline-none focus:ring-2 focus:ring-brand-primary/40"
                                />
                            </div>

                            {sendResult && (
                                <div className={`p-3 rounded-xl text-xs font-bold ${sendResult.startsWith('Sucesso') ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
                                    {sendResult}
                                </div>
                            )}

                            <div className="flex flex-wrap justify-between items-center gap-3 pt-2">
                                <a
                                    href={mailtoBccHref}
                                    className="px-4 py-2.5 rounded-xl border border-gray-200 text-gray-700 hover:bg-gray-50 text-xs font-bold transition"
                                >
                                    Abrir no Cliente de E-mail (BCC)
                                </a>
                                <div className="flex gap-2">
                                    <button
                                        type="button"
                                        onClick={() => setShowEmailModal(false)}
                                        className="px-4 py-2.5 rounded-xl bg-gray-100 text-gray-600 text-sm font-bold"
                                    >
                                        Fechar
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={sending || selectedIds.length === 0}
                                        className="px-6 py-2.5 rounded-xl bg-brand-primary text-white text-sm font-bold hover:bg-brand-primary/90 transition flex items-center gap-2 disabled:opacity-50"
                                    >
                                        {sending ? <Loader2 className="animate-spin" size={16} /> : <Send size={16} />}
                                        Disparar E-mails
                                    </button>
                                </div>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
