'use client';

import { useState, useEffect, useCallback } from 'react';
import { useSession } from 'next-auth/react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import {
    RotateCcw,
    Award,
    CheckCircle2,
    BookOpen,
    AlertTriangle,
    Sparkles,
    ChevronLeft,
    FileText,
    Upload,
    Send,
    Loader2,
    X,
    Video,
    ArrowRight,
    Info,
    ShieldCheck,
    Clock
} from 'lucide-react';
import QuizModal from '@/components/QuizModal';
import { recoveryUnits, recoveryQuizQuestions, RecoveryUnit } from '@/app/recuperacao/data';
import { CourseGradeSummary, RECOVERY_CLASS_ID, RECOVERY_MODULE_ID, REGULAR_MODULES } from '@/lib/grades';
import { useGameStore } from '@/lib/store';

interface StudentGradesPayload {
    courseGrade: CourseGradeSummary;
    completedNodes: string[];
    practicalTotal: number;
    practicalCompleted: number;
    recoveryPracticeSubmission: {
        id: string;
        content: string | null;
        files: string;
        createdAt: string;
    } | null;
}

const MODULE_LABELS: Record<(typeof REGULAR_MODULES)[number], string> = {
    modulo1: 'Etapa 01',
    modulo2: 'Etapa 02',
    modulo3: 'Etapa 03',
    modulo4: 'Etapa 04',
};

export default function RecuperacaoPage() {
    const { data: session } = useSession();
    const { completedNodes: storeCompletedNodes, completeNode, addEducoins, addXp } = useGameStore();

    const [loading, setLoading] = useState(true);
    const [gradesData, setGradesData] = useState<StudentGradesPayload | null>(null);
    const [selectedUnit, setSelectedUnit] = useState<RecoveryUnit | null>(null);
    const [showQuiz, setShowQuiz] = useState(false);
    const [feedbackBanner, setFeedbackBanner] = useState<{ type: 'success' | 'warning' | 'error'; text: string } | null>(null);

    // Practice activity state
    const [practiceText, setPracticeText] = useState('');
    const [practiceFiles, setPracticeFiles] = useState<File[]>([]);
    const [existingPracticeFiles, setExistingPracticeFiles] = useState<{ name: string; url: string; type?: string }[]>([]);
    const [isSubmittingPractice, setIsSubmittingPractice] = useState(false);
    const [practiceSuccess, setPracticeSuccess] = useState(false);
    const [practiceError, setPracticeError] = useState('');

    const fetchGrades = useCallback(async () => {
        try {
            const res = await fetch('/api/student/grades');
            if (res.ok) {
                const data: StudentGradesPayload = await res.json();
                setGradesData(data);
                if (data.recoveryPracticeSubmission) {
                    setPracticeText(data.recoveryPracticeSubmission.content || '');
                    try {
                        const parsed = JSON.parse(data.recoveryPracticeSubmission.files || '[]');
                        setExistingPracticeFiles(Array.isArray(parsed) ? parsed : []);
                    } catch {
                        setExistingPracticeFiles([]);
                    }
                }
            }
        } catch (error) {
            console.error('Erro ao buscar dados da recuperação:', error);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        if (session?.user) {
            fetchGrades();
        }
    }, [session, fetchGrades]);

    const completedNodesSet = new Set([
        ...(storeCompletedNodes || []),
        ...(gradesData?.completedNodes || []),
    ]);

    const handleCompleteUnit = async (unit: RecoveryUnit) => {
        if (!completedNodesSet.has(unit.id)) {
            completeNode(unit.id);
            addEducoins(unit.educoinsReward);
            addXp(50);

            try {
                await fetch('/api/progress', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        moduleId: RECOVERY_MODULE_ID,
                        nodeId: unit.id,
                        reward: unit.educoinsReward,
                    }),
                });
                await fetchGrades();
            } catch (error) {
                console.error('Erro ao salvar revisão:', error);
            }
        }
        setSelectedUnit(null);
    };

    const handlePracticeFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files) {
            setPracticeFiles((prev) => [...prev, ...Array.from(e.target.files || [])]);
        }
    };

    const handleSubmitPractice = async (e: React.FormEvent) => {
        e.preventDefault();
        setPracticeError('');
        setPracticeSuccess(false);

        if (!practiceText.trim() && practiceFiles.length === 0 && existingPracticeFiles.length === 0) {
            setPracticeError('Escreva sua reflexão ou anexe ao menos um arquivo antes de enviar.');
            return;
        }

        setIsSubmittingPractice(true);
        try {
            const formData = new FormData();
            formData.append('classId', RECOVERY_CLASS_ID);
            formData.append('content', practiceText);
            formData.append('isPublic', 'false');
            formData.append('existingFiles', JSON.stringify(existingPracticeFiles));
            practiceFiles.forEach((f) => formData.append('files', f));

            const res = await fetch('/api/activity-submission', {
                method: 'POST',
                body: formData,
            });

            if (res.ok) {
                setPracticeFiles([]);
                setPracticeSuccess(true);

                // Register progress node for recovery practical activity
                if (!completedNodesSet.has('rec-pratica')) {
                    completeNode('rec-pratica');
                    addEducoins(80);
                    await fetch('/api/progress', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                            moduleId: RECOVERY_MODULE_ID,
                            nodeId: 'rec-pratica',
                            reward: 80,
                        }),
                    });
                }

                await fetchGrades();
            } else {
                const msg = await res.text();
                setPracticeError(msg || 'Não foi possível enviar a atividade de recuperação.');
            }
        } catch {
            setPracticeError('Erro de conexão ao enviar atividade.');
        } finally {
            setIsSubmittingPractice(false);
        }
    };

    const handleRecoveryQuizComplete = async (percentage: number, passed: boolean) => {
        setShowQuiz(false);
        const roundedScore = Math.round(percentage);

        try {
            const res = await fetch('/api/quiz/submit', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    moduleId: RECOVERY_MODULE_ID,
                    score: roundedScore,
                    passed,
                }),
            });

            if (res.ok) {
                if (passed && !completedNodesSet.has('rec-prova-final')) {
                    completeNode('rec-prova-final');
                    addEducoins(100);
                    addXp(200);
                }

                await fetchGrades();

                if (passed) {
                    setFeedbackBanner({
                        type: 'success',
                        text: `Parabéns! Você obteve ${roundedScore}% na Avaliação de Recuperação. Esta nota substituiu integralmente a nota de todo o curso!`,
                    });
                } else {
                    setFeedbackBanner({
                        type: 'warning',
                        text: `Você obteve ${roundedScore}% na Avaliação de Recuperação (mínimo de 50% para aprovação). Revise os conteúdos acima e tente novamente quando estiver pronto.`,
                    });
                }
            } else {
                setFeedbackBanner({
                    type: 'error',
                    text: 'Não foi possível salvar sua nota de recuperação. Tente novamente.',
                });
            }
        } catch {
            setFeedbackBanner({
                type: 'error',
                text: 'Erro de conexão ao salvar o resultado da recuperação.',
            });
        }
    };

    const courseGrade = gradesData?.courseGrade;
    const completedReviewCount = recoveryUnits.filter((u) => completedNodesSet.has(u.id)).length;
    const hasPracticeSubmitted = Boolean(gradesData?.recoveryPracticeSubmission);

    if (loading) {
        return (
            <div className="min-h-[60vh] flex flex-col items-center justify-center text-brand-secondary gap-3">
                <Loader2 className="animate-spin text-brand-primary" size={36} />
                <p className="font-semibold">Carregando Módulo de Recuperação...</p>
            </div>
        );
    }

    return (
        <div className="space-y-8 max-w-6xl mx-auto pb-14">
            {/* Top Navigation Back */}
            <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                    <Link
                        href="/dashboard"
                        className="p-2 hover:bg-gray-200/60 rounded-full transition bg-white shadow-sm border border-gray-200/60"
                    >
                        <ChevronLeft size={22} className="text-brand-secondary" />
                    </Link>
                    <div>
                        <span className="text-xs font-extrabold uppercase tracking-wider text-amber-700 bg-amber-100 px-2.5 py-0.5 rounded-full">
                            Módulo Especial • AVA
                        </span>
                        <h1 className="text-3xl font-black font-sans text-brand-secondary mt-1">
                            Módulo de Recuperação
                        </h1>
                    </div>
                </div>

                <Link
                    href="/dashboard/aulas"
                    className="hidden sm:inline-flex items-center gap-2 text-xs font-bold text-gray-600 hover:text-brand-primary bg-white px-4 py-2.5 rounded-xl border border-gray-200 shadow-xs transition"
                >
                    <Clock size={15} /> Ver Cronograma de Aulas
                </Link>
            </div>

            {/* Hero Banner */}
            <motion.section
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-secondary via-[#243942] to-brand-primary p-8 md:p-10 text-white shadow-xl border border-white/10"
            >
                <div className="absolute -right-16 -top-16 w-64 h-64 bg-brand-accent/15 rounded-full blur-3xl pointer-events-none" />
                <div className="absolute -left-16 -bottom-16 w-56 h-56 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

                <div className="relative z-10 flex flex-col lg:flex-row justify-between items-start lg:items-center gap-8">
                    <div className="space-y-4 max-w-2xl">
                        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-brand-accent/20 border border-brand-accent/40 text-brand-accent text-xs font-extrabold uppercase tracking-wider">
                            <RotateCcw size={14} />
                            <span>Regularize suas atividades atrasadas</span>
                        </div>
                        <h2 className="text-2xl md:text-4xl font-black leading-tight">
                            Conclua a Recuperação e substitua a nota de todo o curso
                        </h2>
                        <p className="text-white/85 leading-relaxed text-sm md:text-base">
                            Este módulo foi preparado especialmente para cursistas que ficaram com atividades ou etapas em atraso.
                            Ao realizar a <strong>Avaliação Final de Recuperação</strong>, a nota obtida{' '}
                            <strong className="text-brand-accent underline decoration-brand-accent/60 underline-offset-4">
                                substitui integralmente a nota de todo o curso
                            </strong>
                            .
                        </p>
                    </div>

                    {/* Grade Highlight Box */}
                    <div className="w-full lg:w-80 bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/15 shrink-0 space-y-4">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-bold uppercase tracking-wider text-white/75">
                                Nota Final do Curso
                            </span>
                            {courseGrade?.usedRecovery && (
                                <span className="px-2.5 py-0.5 rounded-full bg-brand-accent text-brand-secondary text-[10px] font-black uppercase">
                                    Recuperação Ativa
                                </span>
                            )}
                        </div>

                        <div className="flex items-baseline gap-2">
                            <span className="text-5xl font-black text-white">
                                {courseGrade?.finalScore !== null && courseGrade?.finalScore !== undefined
                                    ? `${courseGrade.finalScore}%`
                                    : '--'}
                            </span>
                            <span
                                className={`text-xs font-extrabold px-2.5 py-1 rounded-full ${
                                    courseGrade?.status === 'APROVADO'
                                        ? 'bg-emerald-500/25 text-emerald-200 border border-emerald-400/40'
                                        : courseGrade?.status === 'REPROVADO'
                                            ? 'bg-red-500/25 text-red-200 border border-red-400/40'
                                            : 'bg-amber-500/25 text-amber-200 border border-amber-400/40'
                                }`}
                            >
                                {courseGrade?.status || 'PENDENTE'}
                            </span>
                        </div>

                        <p className="text-xs text-white/80 leading-relaxed border-t border-white/15 pt-3">
                            <strong>Origem da nota:</strong>{' '}
                            {courseGrade?.gradeSourceLabel || 'Regular (Etapas 1 a 4)'}
                        </p>
                    </div>
                </div>
            </motion.section>

            {/* Feedback Notification */}
            <AnimatePresence>
                {feedbackBanner && (
                    <motion.div
                        initial={{ opacity: 0, y: -8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -8 }}
                        className={`p-5 rounded-2xl border flex items-start justify-between gap-4 shadow-sm ${
                            feedbackBanner.type === 'success'
                                ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                                : feedbackBanner.type === 'warning'
                                    ? 'bg-amber-50 border-amber-200 text-amber-900'
                                    : 'bg-red-50 border-red-200 text-red-900'
                        }`}
                    >
                        <div className="flex items-start gap-3">
                            {feedbackBanner.type === 'success' ? (
                                <CheckCircle2 className="text-emerald-600 shrink-0 mt-0.5" size={22} />
                            ) : (
                                <AlertTriangle className="text-amber-600 shrink-0 mt-0.5" size={22} />
                            )}
                            <p className="text-sm font-semibold leading-relaxed">{feedbackBanner.text}</p>
                        </div>
                        <button
                            onClick={() => setFeedbackBanner(null)}
                            className="p-1 rounded-lg hover:bg-black/5 transition"
                        >
                            <X size={18} />
                        </button>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Active Recovery Replacement Status Notice */}
            {courseGrade?.usedRecovery && courseGrade.recoveryResult && (
                <div className="bg-emerald-50 border-2 border-emerald-200 rounded-2xl p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                    <div className="flex items-start gap-3.5">
                        <div className="w-11 h-11 rounded-2xl bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-md shadow-emerald-600/20">
                            <ShieldCheck size={24} />
                        </div>
                        <div>
                            <h3 className="font-extrabold text-emerald-900 text-base">
                                Nota de Recuperação Registrada — Substituindo a Nota de Todo o Curso
                            </h3>
                            <p className="text-sm text-emerald-800 mt-0.5">
                                Sua nota de <strong>{courseGrade.recoveryResult.score}%</strong> obtida na Avaliação de Recuperação
                                está valendo como sua <strong>Nota Final do Curso</strong>
                                {courseGrade.completedRegularModules > 0 && (
                                    <> (substituindo a média regular anterior de {courseGrade.regularAverage}%)</>
                                )}
                                .
                            </p>
                        </div>
                    </div>
                    <button
                        onClick={() => setShowQuiz(true)}
                        className="shrink-0 px-4 py-2.5 bg-white text-emerald-800 border border-emerald-300 rounded-xl font-bold text-xs hover:bg-emerald-100 transition"
                    >
                        Refazer Avaliação
                    </button>
                </div>
            )}

            {/* Current Standing Breakdown */}
            <section className="bg-white rounded-3xl p-6 md:p-8 border border-gray-100 shadow-sm space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                        <h3 className="text-lg font-extrabold text-brand-secondary">Resumo do Seu Desempenho Atual</h3>
                        <p className="text-xs text-gray-500">
                            Veja suas notas regulares por etapa e suas atividades práticas entregues.
                        </p>
                    </div>
                    <span className="text-xs font-bold text-brand-primary bg-brand-primary/10 px-3 py-1.5 rounded-xl w-fit">
                        Aulas Práticas Entregues: {gradesData?.practicalCompleted ?? 0}/{gradesData?.practicalTotal ?? 18}
                    </span>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                    {REGULAR_MODULES.map((modId) => {
                        const res = courseGrade?.moduleScores[modId];
                        const isOverridden = Boolean(courseGrade?.usedRecovery);
                        return (
                            <div
                                key={modId}
                                className={`p-4 rounded-2xl border transition ${
                                    isOverridden
                                        ? 'bg-gray-50/70 border-gray-200 opacity-75'
                                        : res?.passed
                                            ? 'bg-green-50/60 border-green-200'
                                            : 'bg-gray-50 border-gray-200'
                                }`}
                            >
                                <p className="text-[11px] font-bold uppercase tracking-wider text-gray-500">
                                    {MODULE_LABELS[modId]}
                                </p>
                                <p className={`text-2xl font-black mt-1 ${isOverridden ? 'line-through text-gray-400' : 'text-brand-secondary'}`}>
                                    {res ? `${res.score}%` : '--'}
                                </p>
                                <p className="text-[10px] font-semibold text-gray-400 mt-0.5">
                                    {isOverridden
                                        ? 'Substituída'
                                        : res
                                            ? res.passed
                                                ? 'Aprovado'
                                                : 'Reprovado'
                                            : 'Pendente'}
                                </p>
                            </div>
                        );
                    })}

                    {/* Recovery Column */}
                    <div className="p-4 rounded-2xl border-2 border-amber-300 bg-amber-50/80 col-span-2 md:col-span-1">
                        <p className="text-[11px] font-black uppercase tracking-wider text-amber-800 flex items-center gap-1">
                            <Sparkles size={12} /> Recuperação
                        </p>
                        <p className="text-2xl font-black mt-1 text-amber-900">
                            {courseGrade?.recoveryResult ? `${courseGrade.recoveryResult.score}%` : '--'}
                        </p>
                        <p className="text-[10px] font-bold text-amber-700 mt-0.5">
                            {courseGrade?.recoveryResult
                                ? courseGrade.recoveryResult.passed
                                    ? 'Nota do Curso'
                                    : 'Tentar novamente'
                                : 'Disponível'}
                        </p>
                    </div>
                </div>
            </section>

            {/* STEP 1: REVIEW UNITS */}
            <section className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                        <span className="text-xs font-extrabold uppercase tracking-wider text-brand-primary">
                            Passo 1 • Estudo Dirigido
                        </span>
                        <h3 className="text-2xl font-black text-brand-secondary">
                            Revisão Integrada dos 4 Módulos
                        </h3>
                        <p className="text-sm text-gray-500">
                            Todos os conteúdos estão liberados para revisão rápida antes da prova de recuperação.
                        </p>
                    </div>
                    <span className="text-xs font-bold text-gray-600 bg-white border border-gray-200 px-3.5 py-2 rounded-xl w-fit">
                        Revisões lidas: <strong>{completedReviewCount}/{recoveryUnits.length}</strong>
                    </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {recoveryUnits.map((unit) => {
                        const isDone = completedNodesSet.has(unit.id);
                        return (
                            <motion.div
                                key={unit.id}
                                whileHover={{ y: -3 }}
                                className={`bg-white rounded-3xl p-6 border shadow-xs transition flex flex-col justify-between gap-4 ${
                                    isDone ? 'border-emerald-200 bg-emerald-50/20' : 'border-gray-100 hover:border-brand-primary/40'
                                }`}
                            >
                                <div className="space-y-2.5">
                                    <div className="flex items-center justify-between gap-2">
                                        <span className="text-[11px] font-extrabold uppercase tracking-wider text-brand-primary bg-brand-primary/10 px-2.5 py-1 rounded-lg">
                                            {unit.etapaRef}
                                        </span>
                                        {isDone ? (
                                            <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 bg-emerald-100 px-2.5 py-1 rounded-full">
                                                <CheckCircle2 size={14} /> Revisado
                                            </span>
                                        ) : (
                                            <span className="text-xs font-bold text-amber-600">
                                                +{unit.educoinsReward} Educoins
                                            </span>
                                        )}
                                    </div>
                                    <h4 className="text-lg font-extrabold text-brand-secondary leading-snug">
                                        {unit.title}
                                    </h4>
                                    <p className="text-xs text-gray-500 leading-relaxed line-clamp-2">
                                        {unit.summary}
                                    </p>
                                </div>

                                <button
                                    onClick={() => setSelectedUnit(unit)}
                                    className={`w-full py-3 px-4 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition ${
                                        isDone
                                            ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                                            : 'bg-brand-secondary text-white hover:bg-brand-primary'
                                    }`}
                                >
                                    <BookOpen size={15} />
                                    {isDone ? 'Rever Conteúdo' : 'Estudar Revisão'}
                                </button>
                            </motion.div>
                        );
                    })}
                </div>
            </section>

            {/* STEP 2: INTEGRATED PRACTICAL RECOVERY ACTIVITY */}
            <section className="bg-white rounded-3xl p-6 md:p-8 border border-gray-100 shadow-sm space-y-6">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-4 border-b border-gray-100">
                    <div>
                        <span className="text-xs font-extrabold uppercase tracking-wider text-brand-primary">
                            Passo 2 • Regularização Prática (Recomendado para Atividades Atrasadas)
                        </span>
                        <h3 className="text-2xl font-black text-brand-secondary mt-0.5">
                            Atividade Prática Integradora de Recuperação
                        </h3>
                        <p className="text-sm text-gray-500 mt-1 max-w-3xl">
                            Relate em um único registro uma proposta ou experiência de Educação Patrimonial na sua escola ou comunidade,
                            articulando memória local, paisagem cultural e gestão participativa. Você pode anexar fotos, PDFs ou vídeos.
                        </p>
                    </div>
                    {hasPracticeSubmitted && (
                        <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-100 text-emerald-800 font-bold text-xs shrink-0 w-fit">
                            <CheckCircle2 size={16} /> Atividade Entregue
                        </span>
                    )}
                </div>

                <form onSubmit={handleSubmitPractice} className="space-y-5">
                    <div>
                        <label className="block text-sm font-bold text-gray-700 mb-2 flex items-center gap-2">
                            <FileText size={16} className="text-brand-primary" />
                            Relato / Proposta Integradora de Educação Patrimonial
                        </label>
                        <textarea
                            value={practiceText}
                            onChange={(e) => setPracticeText(e.target.value)}
                            placeholder="Descreva aqui seu relato, projeto ou reflexão integradora contemplando as atividades práticas do curso..."
                            className="w-full h-36 px-4 py-3 rounded-2xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-brand-primary/40 bg-gray-50/50 resize-y text-sm"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-bold text-gray-700 mb-2 flex items-center gap-2">
                            <Upload size={16} className="text-brand-primary" />
                            Anexos Complementares (Opcional — Fotos, PDFs, Vídeos)
                        </label>

                        <div className="flex flex-wrap gap-3 items-center">
                            {existingPracticeFiles.map((file, idx) => (
                                <div
                                    key={`existing-${idx}`}
                                    className="flex items-center gap-2 bg-emerald-50 border border-emerald-200 text-emerald-800 px-3 py-2 rounded-xl text-xs font-bold"
                                >
                                    {file.type?.startsWith('video') ? <Video size={14} /> : <FileText size={14} />}
                                    <a href={file.url} target="_blank" rel="noopener noreferrer" className="hover:underline max-w-[160px] truncate">
                                        {file.name}
                                    </a>
                                    <button
                                        type="button"
                                        onClick={() => setExistingPracticeFiles((prev) => prev.filter((_, i) => i !== idx))}
                                        className="text-red-500 hover:text-red-700 ml-1"
                                        title="Remover anexo"
                                    >
                                        <X size={14} />
                                    </button>
                                </div>
                            ))}

                            {practiceFiles.map((file, idx) => (
                                <div
                                    key={`new-${idx}`}
                                    className="flex items-center gap-2 bg-brand-primary/10 border border-brand-primary/20 text-brand-secondary px-3 py-2 rounded-xl text-xs font-bold"
                                >
                                    <FileText size={14} className="text-brand-primary" />
                                    <span className="max-w-[160px] truncate">{file.name}</span>
                                    <button
                                        type="button"
                                        onClick={() => setPracticeFiles((prev) => prev.filter((_, i) => i !== idx))}
                                        className="text-red-500 hover:text-red-700 ml-1"
                                    >
                                        <X size={14} />
                                    </button>
                                </div>
                            ))}

                            <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border-2 border-dashed border-gray-300 hover:border-brand-primary hover:bg-brand-primary/5 text-xs font-bold text-gray-600 hover:text-brand-primary cursor-pointer transition">
                                <Upload size={15} /> Adicionar Arquivos
                                <input type="file" multiple onChange={handlePracticeFileChange} className="hidden" />
                            </label>
                        </div>
                    </div>

                    {practiceError && (
                        <p className="text-xs font-bold text-red-600 bg-red-50 border border-red-200 px-4 py-3 rounded-xl">
                            {practiceError}
                        </p>
                    )}

                    {practiceSuccess && (
                        <p className="text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-4 py-3 rounded-xl flex items-center gap-2">
                            <CheckCircle2 size={16} /> Atividade prática de recuperação registrada com sucesso!
                        </p>
                    )}

                    <div className="flex justify-end">
                        <button
                            type="submit"
                            disabled={isSubmittingPractice}
                            className="px-6 py-3 bg-brand-secondary hover:bg-brand-primary text-white font-bold text-sm rounded-xl transition shadow-md flex items-center gap-2 disabled:opacity-60"
                        >
                            {isSubmittingPractice ? (
                                <Loader2 className="animate-spin" size={18} />
                            ) : (
                                <>
                                    <Send size={16} />
                                    {hasPracticeSubmitted ? 'Atualizar Atividade de Recuperação' : 'Enviar Atividade de Recuperação'}
                                </>
                            )}
                        </button>
                    </div>
                </form>
            </section>

            {/* STEP 3: FINAL RECOVERY ASSESSMENT */}
            <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-amber-50 via-yellow-50 to-orange-50 border-2 border-amber-300 p-8 md:p-10 shadow-md">
                <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
                    <div className="space-y-3 max-w-2xl">
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-200/80 text-amber-900 text-xs font-black uppercase tracking-wider">
                            <Award size={14} /> Passo 3 • Avaliação Substitutiva Global
                        </div>
                        <h3 className="text-2xl md:text-3xl font-black text-brand-secondary">
                            Avaliação Final de Recuperação
                        </h3>
                        <p className="text-sm md:text-base text-gray-700 leading-relaxed">
                            Responda a <strong>10 questões objetivas</strong> abrangendo as 4 etapas da formação.
                            Atingindo <strong>50% ou mais</strong>, você garante sua aprovação.{' '}
                            <strong>Atenção:</strong> ao finalizar esta prova, a nota obtida{' '}
                            <strong className="text-brand-primary">substitui integralmente a nota de todo o curso</strong>.
                        </p>

                        <div className="flex flex-wrap gap-3 pt-1 text-xs font-bold text-amber-900">
                            <span className="bg-white/80 border border-amber-200 px-3 py-1.5 rounded-lg flex items-center gap-1.5">
                                <Info size={14} className="text-amber-700" /> 10 Questões Integradas
                            </span>
                            <span className="bg-white/80 border border-amber-200 px-3 py-1.5 rounded-lg flex items-center gap-1.5">
                                <CheckCircle2 size={14} className="text-emerald-600" /> Aprovação a partir de 50%
                            </span>
                            <span className="bg-white/80 border border-amber-200 px-3 py-1.5 rounded-lg flex items-center gap-1.5">
                                <RotateCcw size={14} className="text-brand-primary" /> Substitui a nota de todo o curso
                            </span>
                        </div>
                    </div>

                    <div className="w-full lg:w-auto flex flex-col items-stretch lg:items-end gap-2 shrink-0">
                        <button
                            onClick={() => setShowQuiz(true)}
                            className="px-8 py-4 bg-brand-primary hover:bg-brand-primary/90 text-white font-black text-base rounded-2xl shadow-xl shadow-brand-primary/25 transition hover:-translate-y-0.5 flex items-center justify-center gap-2.5"
                        >
                            <Award size={20} />
                            {courseGrade?.usedRecovery ? 'Refazer Avaliação de Recuperação' : 'Iniciar Avaliação de Recuperação'}
                            <ArrowRight size={18} />
                        </button>
                        {courseGrade?.recoveryResult && (
                            <p className="text-xs text-amber-900/80 text-center lg:text-right font-semibold">
                                Melhor nota registrada: <strong>{courseGrade.recoveryResult.score}%</strong> ({courseGrade.recoveryAttempts}{' '}
                                {courseGrade.recoveryAttempts === 1 ? 'tentativa' : 'tentativas'})
                            </p>
                        )}
                    </div>
                </div>
            </section>

            {/* REVIEW UNIT READER MODAL */}
            <AnimatePresence>
                {selectedUnit && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            className="bg-white rounded-3xl w-full max-w-3xl max-h-[88vh] overflow-hidden shadow-2xl flex flex-col"
                        >
                            <div className="bg-brand-secondary p-6 text-white flex justify-between items-start gap-4">
                                <div>
                                    <span className="text-xs font-bold uppercase tracking-wider text-brand-accent">
                                        {selectedUnit.etapaRef}
                                    </span>
                                    <h3 className="text-2xl font-black mt-1">{selectedUnit.title}</h3>
                                    <p className="text-xs text-white/75 mt-1">{selectedUnit.subtitle}</p>
                                </div>
                                <button
                                    onClick={() => setSelectedUnit(null)}
                                    className="p-2 hover:bg-white/10 rounded-full transition text-white/80 hover:text-white"
                                >
                                    <X size={22} />
                                </button>
                            </div>

                            <div className="p-6 md:p-8 overflow-y-auto space-y-6 flex-1">
                                <p className="text-gray-700 leading-relaxed text-base">{selectedUnit.summary}</p>

                                {selectedUnit.quote && (
                                    <blockquote className="p-5 bg-brand-secondary/5 border-l-4 border-brand-primary rounded-r-2xl">
                                        <p className="italic text-brand-secondary font-medium leading-relaxed">
                                            "{selectedUnit.quote.text}"
                                        </p>
                                        <footer className="text-xs font-bold text-brand-primary mt-2">
                                            — {selectedUnit.quote.author}
                                        </footer>
                                    </blockquote>
                                )}

                                <div className="space-y-3">
                                    <h4 className="font-extrabold text-brand-secondary text-sm uppercase tracking-wider">
                                        Pontos-Chave para a Avaliação
                                    </h4>
                                    <ul className="space-y-2.5">
                                        {selectedUnit.keyPoints.map((point, idx) => (
                                            <li
                                                key={idx}
                                                className="flex items-start gap-3 p-3.5 bg-gray-50 rounded-xl border border-gray-100 text-sm text-gray-700"
                                            >
                                                <span className="w-6 h-6 rounded-full bg-brand-primary text-white text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                                                    {idx + 1}
                                                </span>
                                                <span>{point}</span>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            </div>

                            <div className="p-5 bg-gray-50 border-t border-gray-100 flex justify-between items-center gap-4">
                                <button
                                    onClick={() => setSelectedUnit(null)}
                                    className="px-5 py-2.5 rounded-xl text-gray-600 font-bold text-sm hover:bg-gray-200/70 transition"
                                >
                                    Fechar
                                </button>
                                <button
                                    onClick={() => handleCompleteUnit(selectedUnit)}
                                    className="px-6 py-3 bg-brand-primary hover:bg-brand-primary/90 text-white font-bold text-sm rounded-xl shadow-md flex items-center gap-2 transition"
                                >
                                    <CheckCircle2 size={18} />
                                    {completedNodesSet.has(selectedUnit.id)
                                        ? 'Concluir Leitura'
                                        : `Marcar Revisão Concluída (+${selectedUnit.educoinsReward} Educoins)`}
                                </button>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* RECOVERY QUIZ MODAL */}
            {showQuiz && (
                <QuizModal
                    questions={recoveryQuizQuestions}
                    questionCount={10}
                    title="Avaliação de Recuperação"
                    resultNotice="A nota obtida nesta Avaliação de Recuperação substitui integralmente a nota de todo o curso."
                    onClose={() => setShowQuiz(false)}
                    onComplete={handleRecoveryQuizComplete}
                />
            )}
        </div>
    );
}
