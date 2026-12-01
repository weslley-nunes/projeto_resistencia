'use client';

import { useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Mic,
    CheckCircle,
    ChevronLeft,
    ChevronRight,
    X,
    Sparkles,
    ArrowLeft,
    Headphones,
    Radio,
    Loader2,
    Award,
    FileText
} from 'lucide-react';
import GameMap from '@/components/GameMap';
import QuizModal from '@/components/QuizModal';
import ActivitySubmissionForm from '@/components/ActivitySubmissionForm';
import PracticalReportForm from '@/components/PracticalReportForm';
import { useGameStore } from '@/lib/store';
import { MapNode } from '@/app/modulo1/data';
import { podcastNodes, podcastQuizQuestions } from './data';

const OVERDUE_OPTIONS = [
    'Etapa 01 — Direito à Memória',
    'Etapa 02 — Memória e Paisagem',
    'Etapa 03 — Educação Patrimonial',
    'Etapa 04 — Gestão do Patrimônio',
    'Atividades das Aulas Práticas'
];

export default function RecuperacaoPage() {
    const completedNodes = useGameStore(state => state.completedNodes);
    const completeNode = useGameStore(state => state.completeNode);
    const addEducoins = useGameStore(state => state.addEducoins);
    const addXp = useGameStore(state => state.addXp);

    const isEnrolled = completedNodes.includes('rec-candidatura');
    const isTrailCompleted = completedNodes.includes('rec-podcast-final');
    const isReportSubmitted = completedNodes.includes('rec-relatorio-pratico');

    const [activeRecoveryTab, setActiveRecoveryTab] = useState<'podcast' | 'relatorio'>('podcast');

    // Simple candidacy state
    const [selectedTargets, setSelectedTargets] = useState<string[]>(['Atividades das Aulas Práticas']);
    const [justification, setJustification] = useState('');
    const [enrolling, setEnrolling] = useState(false);
    const [enrollError, setEnrollError] = useState('');

    // Trail modal state
    const [selectedNode, setSelectedNode] = useState<MapNode | null>(null);
    const [currentSlideIndex, setCurrentSlideIndex] = useState(0);
    const [showQuiz, setShowQuiz] = useState(false);

    const toggleTarget = (item: string) => {
        setSelectedTargets(prev =>
            prev.includes(item) ? prev.filter(i => i !== item) : [...prev, item]
        );
    };

    const handleEnroll = async (e: React.FormEvent) => {
        e.preventDefault();
        setEnrolling(true);
        setEnrollError('');

        try {
            const summary = `Candidatura à Recuperação (Podcast). Atividades a substituir: ${
                selectedTargets.length > 0 ? selectedTargets.join(', ') : 'Atividades em atraso'
            }.${justification.trim() ? ` Observação: ${justification.trim()}` : ''}`;

            const formData = new FormData();
            formData.append('type', 'open-text');
            formData.append('moduleId', 'recuperacao');
            formData.append('nodeId', 'rec-candidatura');
            formData.append('content', summary);

            await fetch('/api/activity/submit', {
                method: 'POST',
                body: formData
            });

            const progRes = await fetch('/api/progress', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    moduleId: 'recuperacao',
                    nodeId: 'rec-candidatura',
                    reward: 20
                })
            });

            if (!progRes.ok) {
                throw new Error('Não foi possível confirmar sua candidatura agora.');
            }

            completeNode('rec-candidatura');
            addEducoins(20);
            addXp(30);
        } catch (err: any) {
            setEnrollError(err.message || 'Erro ao registrar candidatura.');
        } finally {
            setEnrolling(false);
        }
    };

    const handleNodeClick = (node: MapNode) => {
        if (node.type === 'final') {
            setSelectedNode(node);
            setShowQuiz(true);
        } else {
            setSelectedNode(node);
            setCurrentSlideIndex(0);
        }
    };

    const handleNextSlide = () => {
        if (selectedNode && currentSlideIndex < selectedNode.slides.length - 1) {
            setCurrentSlideIndex(prev => prev + 1);
        } else {
            handleCompleteLesson();
        }
    };

    const handlePrevSlide = () => {
        if (currentSlideIndex > 0) {
            setCurrentSlideIndex(prev => prev - 1);
        }
    };

    const handleCompleteLesson = async () => {
        if (!selectedNode) return;

        if (!completedNodes.includes(selectedNode.id)) {
            completeNode(selectedNode.id);
            addEducoins(selectedNode.educoinsReward);
            addXp(50);

            try {
                await fetch('/api/progress', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        moduleId: 'recuperacao',
                        nodeId: selectedNode.id,
                        reward: selectedNode.educoinsReward
                    })
                });
            } catch (error) {
                console.error('Failed to save recovery progress', error);
            }
        }

        setSelectedNode(null);
        setCurrentSlideIndex(0);
    };

    const handleQuizComplete = async (percentage: number, passed: boolean) => {
        setShowQuiz(false);

        try {
            await fetch('/api/quiz/submit', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    moduleId: 'recuperacao',
                    score: Math.round(percentage),
                    passed
                })
            });
        } catch (error) {
            console.error('Failed to save recovery quiz result', error);
        }

        if (passed && selectedNode) {
            if (!completedNodes.includes(selectedNode.id)) {
                completeNode(selectedNode.id);
                addEducoins(selectedNode.educoinsReward);
                addXp(200);
                try {
                    await fetch('/api/progress', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                            moduleId: 'recuperacao',
                            nodeId: selectedNode.id,
                            reward: selectedNode.educoinsReward
                        })
                    });
                } catch (err) {
                    console.error('Failed to persist final recovery node', err);
                }
                alert(`Parabéns! Você concluiu a Trilha de Recuperação (Podcast) com ${percentage.toFixed(0)}%!`);
            }
            setSelectedNode(null);
        } else if (!passed) {
            alert(`Você atingiu ${percentage.toFixed(0)}%. Precisa de pelo menos 50% para concluir a recuperação.`);
            setSelectedNode(null);
        }
    };

    const completedCount = podcastNodes.filter(n => completedNodes.includes(n.id)).length;

    return (
        <div className="space-y-8 max-w-6xl mx-auto">
            {/* Top Navigation & Highlight Banner */}
            <div className="flex items-center justify-between">
                <Link
                    href="/dashboard"
                    className="inline-flex items-center gap-2 text-sm font-semibold text-gray-500 hover:text-brand-primary transition"
                >
                    <ArrowLeft size={16} />
                    Voltar para Minha Jornada
                </Link>
                {isEnrolled && (
                    <span className="px-4 py-1.5 rounded-full bg-amber-100 text-amber-800 text-xs font-extrabold uppercase tracking-wider border border-amber-300">
                        Progresso: {completedCount} / {podcastNodes.length} etapas
                    </span>
                )}
            </div>

            <div className="bg-gradient-to-br from-brand-secondary via-[#2c1d18] to-brand-primary text-white rounded-3xl p-8 shadow-xl border border-amber-400/30 relative overflow-hidden">
                <div className="absolute -right-10 -top-10 w-56 h-56 bg-amber-400/15 rounded-full blur-2xl pointer-events-none" />
                <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div className="space-y-3 max-w-2xl">
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-400 text-brand-secondary text-xs font-extrabold uppercase tracking-wider">
                            <Sparkles size={14} />
                            Período de Recuperação • Substituição de Tarefas
                        </div>
                        <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight">
                            Espaço de Recuperação: Produção de Podcast
                        </h1>
                        <p className="text-white/85 text-sm md:text-base leading-relaxed">
                            Está com atividades atrasadas? Aqui você pode <strong>substituir as tarefas passadas</strong> realizando esta trilha prática guiada até publicar o seu próprio podcast sobre Educação Patrimonial.
                        </p>
                    </div>
                    <div className="flex items-center gap-3 bg-white/10 backdrop-blur-md p-4 rounded-2xl border border-white/15 shrink-0">
                        <div className="w-12 h-12 rounded-xl bg-amber-400 text-brand-secondary flex items-center justify-center">
                            <Mic size={26} />
                        </div>
                        <div>
                            <p className="text-xs text-white/70 uppercase font-bold">1ª Recuperação</p>
                            <p className="font-bold text-lg">Podcast Educativo</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Candidatura Simples OR Trilha de Podcast */}
            {!isEnrolled ? (
                <motion.div
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-white rounded-3xl p-8 shadow-lg border border-amber-200 max-w-3xl mx-auto"
                >
                    <div className="flex items-center gap-3 mb-4">
                        <div className="w-11 h-11 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center">
                            <Radio size={22} />
                        </div>
                        <div>
                            <h2 className="text-2xl font-bold text-brand-secondary">Candidatura Simples à Recuperação</h2>
                            <p className="text-sm text-gray-500">Confirme sua participação para liberar imediatamente a trilha de Podcast.</p>
                        </div>
                    </div>

                    <form onSubmit={handleEnroll} className="space-y-6 mt-6">
                        <div>
                            <label className="block text-sm font-bold text-gray-700 mb-3">
                                Quais atividades atrasadas você deseja substituir? (opcional)
                            </label>
                            <div className="grid sm:grid-cols-2 gap-2.5">
                                {OVERDUE_OPTIONS.map(option => {
                                    const checked = selectedTargets.includes(option);
                                    return (
                                        <button
                                            key={option}
                                            type="button"
                                            onClick={() => toggleTarget(option)}
                                            className={`p-3 rounded-xl border text-left text-sm font-medium transition flex items-center gap-2.5 ${
                                                checked
                                                    ? 'bg-amber-50 border-amber-400 text-amber-900'
                                                    : 'bg-gray-50 border-gray-200 text-gray-600 hover:bg-gray-100'
                                            }`}
                                        >
                                            <span className={`w-4 h-4 rounded flex items-center justify-center text-xs ${
                                                checked ? 'bg-amber-500 text-white' : 'bg-white border border-gray-300'
                                            }`}>
                                                {checked ? '✓' : ''}
                                            </span>
                                            {option}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-bold text-gray-700 mb-2">
                                Observação rápida (opcional)
                            </label>
                            <textarea
                                value={justification}
                                onChange={(e) => setJustification(e.target.value)}
                                placeholder="Ex.: Tive dificuldade de envio na Etapa 2 e vou substituir pelo episódio de podcast..."
                                className="w-full p-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-amber-400 outline-none text-sm h-24 resize-y"
                            />
                        </div>

                        {enrollError && (
                            <p className="text-sm text-red-600 bg-red-50 p-3 rounded-xl">{enrollError}</p>
                        )}

                        <button
                            type="submit"
                            disabled={enrolling}
                            className="w-full py-4 rounded-2xl bg-gradient-to-r from-amber-500 to-brand-primary text-white font-extrabold text-base hover:opacity-95 transition shadow-lg flex items-center justify-center gap-2 disabled:opacity-50"
                        >
                            {enrolling ? (
                                <>
                                    <Loader2 className="animate-spin" size={20} />
                                    Confirmando candidatura...
                                </>
                            ) : (
                                <>
                                    <Headphones size={20} />
                                    Confirmar Candidatura e Iniciar Trilha de Podcast
                                </>
                            )}
                        </button>
                    </form>
                </motion.div>
            ) : (
                <div className="space-y-6">
                    {/* Selector between 1st and 2nd Recovery Elements */}
                    <div className="grid sm:grid-cols-2 gap-4">
                        <button
                            type="button"
                            onClick={() => setActiveRecoveryTab('podcast')}
                            className={`p-5 rounded-2xl border-2 text-left transition flex items-center justify-between gap-4 ${
                                activeRecoveryTab === 'podcast'
                                    ? 'bg-amber-50 border-amber-500 shadow-md'
                                    : 'bg-white border-gray-200 hover:border-amber-300'
                            }`}
                        >
                            <div className="flex items-center gap-3.5">
                                <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${
                                    activeRecoveryTab === 'podcast' ? 'bg-amber-500 text-white' : 'bg-gray-100 text-gray-500'
                                }`}>
                                    <Mic size={22} />
                                </div>
                                <div>
                                    <p className="text-[11px] font-extrabold uppercase tracking-wider text-amber-700">1ª Recuperação</p>
                                    <p className="font-bold text-brand-secondary">Trilha: Produção de Podcast</p>
                                </div>
                            </div>
                            <span className={`px-3 py-1 rounded-full text-xs font-bold shrink-0 ${
                                isTrailCompleted ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-800'
                            }`}>
                                {isTrailCompleted ? 'Concluída ✓' : `${completedCount}/${podcastNodes.length}`}
                            </span>
                        </button>

                        <button
                            type="button"
                            onClick={() => setActiveRecoveryTab('relatorio')}
                            className={`p-5 rounded-2xl border-2 text-left transition flex items-center justify-between gap-4 ${
                                activeRecoveryTab === 'relatorio'
                                    ? 'bg-brand-primary/10 border-brand-primary shadow-md'
                                    : 'bg-white border-gray-200 hover:border-brand-primary/50'
                            }`}
                        >
                            <div className="flex items-center gap-3.5">
                                <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${
                                    activeRecoveryTab === 'relatorio' ? 'bg-brand-primary text-white' : 'bg-gray-100 text-gray-500'
                                }`}>
                                    <FileText size={22} />
                                </div>
                                <div>
                                    <p className="text-[11px] font-extrabold uppercase tracking-wider text-brand-primary">2ª Recuperação • Práticas</p>
                                    <p className="font-bold text-brand-secondary">Relatório de Atividade Prática</p>
                                </div>
                            </div>
                            <span className={`px-3 py-1 rounded-full text-xs font-bold shrink-0 ${
                                isReportSubmitted ? 'bg-green-100 text-green-700' : 'bg-stone-100 text-stone-700'
                            }`}>
                                {isReportSubmitted ? 'Enviado ✓' : 'Substitui Notas'}
                            </span>
                        </button>
                    </div>

                    {activeRecoveryTab === 'podcast' ? (
                        <div className="space-y-6">
                            {isTrailCompleted && (
                                <div className="bg-green-50 border border-green-200 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-green-800">
                                    <div className="flex items-center gap-4">
                                        <Award className="text-green-600 shrink-0" size={32} />
                                        <div>
                                            <h3 className="font-bold text-lg">Trilha de Podcast Concluída!</h3>
                                            <p className="text-sm">
                                                Agora você também pode preencher a 2ª Recuperação (Relatório de Atividade Prática) para substituir as notas práticas pendentes.
                                            </p>
                                        </div>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => setActiveRecoveryTab('relatorio')}
                                        className="px-4 py-2.5 rounded-xl bg-green-700 text-white font-bold text-xs hover:bg-green-800 transition shrink-0"
                                    >
                                        Ir para Relatório Prático →
                                    </button>
                                </div>
                            )}

                            <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
                                <div>
                                    <h2 className="text-xl font-bold text-brand-secondary">
                                        Trilha 1: Do Roteiro à Publicação do Seu Podcast
                                    </h2>
                                    <p className="text-sm text-gray-500">
                                        Clique na etapa dourada pulsante para começar e avance passo a passo até publicar seu episódio.
                                    </p>
                                </div>
                                <span className="px-4 py-2 rounded-xl bg-amber-50 text-amber-800 border border-amber-200 text-xs font-bold whitespace-nowrap">
                                    Candidatura Confirmada ✓
                                </span>
                            </div>

                            <div className="w-full">
                                <GameMap
                                    nodes={podcastNodes}
                                    onNodeClick={handleNodeClick}
                                    completedNodes={completedNodes}
                                    backgroundImage="/assets/podcast_map_bg.jpg"
                                />
                            </div>
                        </div>
                    ) : (
                        <PracticalReportForm />
                    )}
                </div>
            )}

            {/* SLIDE VIEWER MODAL */}
            <AnimatePresence>
                {selectedNode && !showQuiz && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            className="bg-white rounded-3xl w-full max-w-4xl h-[82vh] overflow-hidden shadow-2xl flex flex-col relative"
                        >
                            <button
                                onClick={() => setSelectedNode(null)}
                                className="absolute top-4 right-4 z-20 p-2 bg-black/10 hover:bg-black/20 rounded-full transition"
                            >
                                <X size={24} />
                            </button>

                            <div className="relative w-full h-full flex flex-col md:flex-row">
                                {selectedNode.slides[currentSlideIndex].image && (
                                    <div className="w-full md:w-1/2 h-48 md:h-full bg-gray-100 relative shrink-0">
                                        <img
                                            src={selectedNode.slides[currentSlideIndex].image}
                                            alt="Ilustração da etapa"
                                            className="w-full h-full object-cover"
                                        />
                                        <div className="absolute inset-0 bg-gradient-to-t md:bg-gradient-to-r from-transparent to-white/10" />
                                    </div>
                                )}

                                <div
                                    className={`flex-1 flex flex-col p-6 md:p-10 pb-24 md:pb-28 overflow-y-auto ${
                                        selectedNode.slides[currentSlideIndex].type === 'video' ? 'justify-start' : 'justify-center'
                                    } ${!selectedNode.slides[currentSlideIndex].image ? 'max-w-3xl mx-auto w-full' : ''}`}
                                >
                                    <span className="text-brand-accent font-bold tracking-widest text-xs md:text-sm mb-2 uppercase">
                                        {selectedNode.slides[currentSlideIndex].type === 'video'
                                            ? 'Videoaula • YouTube'
                                            : selectedNode.slides[currentSlideIndex].type}
                                    </span>
                                    <h2 className="text-2xl md:text-3xl font-bold text-brand-secondary mb-4 leading-tight">
                                        {selectedNode.slides[currentSlideIndex].title}
                                    </h2>

                                    {/* Text / Cover / Image-Text */}
                                    {(selectedNode.slides[currentSlideIndex].type === 'text' ||
                                        selectedNode.slides[currentSlideIndex].type === 'cover' ||
                                        selectedNode.slides[currentSlideIndex].type === 'quote' ||
                                        selectedNode.slides[currentSlideIndex].type === 'image-text') && (
                                        <div className="prose prose-sm md:prose-base text-gray-600 mb-6 leading-relaxed overflow-y-auto pr-2">
                                            {selectedNode.slides[currentSlideIndex].content.split('\n').map((line, i) => (
                                                <p key={i} className="mb-2">{line}</p>
                                            ))}
                                        </div>
                                    )}

                                    {/* YouTube Video Slide */}
                                    {selectedNode.slides[currentSlideIndex].type === 'video' && (
                                        <div className="space-y-4">
                                            <p className="text-gray-600 text-sm md:text-base">
                                                {selectedNode.slides[currentSlideIndex].content}
                                            </p>
                                            {selectedNode.slides[currentSlideIndex].videoUrl && (
                                                <div className="aspect-video w-full rounded-2xl overflow-hidden shadow-lg border border-gray-200 bg-black">
                                                    <iframe
                                                        width="100%"
                                                        height="100%"
                                                        src={selectedNode.slides[currentSlideIndex].videoUrl}
                                                        title={selectedNode.slides[currentSlideIndex].title}
                                                        frameBorder="0"
                                                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                                                        allowFullScreen
                                                        className="w-full h-full"
                                                    />
                                                </div>
                                            )}
                                        </div>
                                    )}

                                    {/* Interactive Activity */}
                                    {selectedNode.slides[currentSlideIndex].activity && (
                                        <div className="bg-brand-secondary/5 p-6 rounded-2xl border border-brand-secondary/10 flex flex-col gap-4 mt-2">
                                            <p className="font-bold text-base md:text-lg text-brand-secondary">
                                                {selectedNode.slides[currentSlideIndex].activity?.question}
                                            </p>
                                            {(selectedNode.slides[currentSlideIndex].activity?.type === 'open-text' ||
                                                selectedNode.slides[currentSlideIndex].activity?.type === 'file-upload') && (
                                                <ActivitySubmissionForm
                                                    type={selectedNode.slides[currentSlideIndex].activity?.type as 'open-text' | 'file-upload'}
                                                    nodeId={selectedNode.id}
                                                    moduleId="recuperacao"
                                                />
                                            )}
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Navigation Footer */}
                            <div className="absolute bottom-0 left-0 right-0 p-5 bg-white/95 backdrop-blur-md border-t border-gray-100 flex justify-between items-center z-20">
                                <button
                                    onClick={handlePrevSlide}
                                    disabled={currentSlideIndex === 0}
                                    className="px-5 py-2.5 rounded-xl hover:bg-gray-100 disabled:opacity-30 disabled:cursor-not-allowed font-bold text-gray-500 flex items-center gap-2 transition"
                                >
                                    <ChevronLeft size={20} /> Anterior
                                </button>

                                <div className="flex gap-2">
                                    {selectedNode.slides.map((_, idx) => (
                                        <div
                                            key={idx}
                                            className={`h-2 rounded-full transition-all duration-300 ${
                                                idx === currentSlideIndex ? 'w-8 bg-brand-primary' : 'w-2 bg-gray-300'
                                            }`}
                                        />
                                    ))}
                                </div>

                                <button
                                    onClick={handleNextSlide}
                                    className="px-7 py-2.5 bg-brand-primary text-white rounded-xl shadow-lg hover:bg-brand-primary/90 font-bold flex items-center gap-2 transition transform active:scale-95"
                                >
                                    {currentSlideIndex === selectedNode.slides.length - 1 ? 'Concluir' : 'Próximo'}
                                    {currentSlideIndex === selectedNode.slides.length - 1 ? <CheckCircle size={20} /> : <ChevronRight size={20} />}
                                </button>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* QUIZ MODAL */}
            {showQuiz && (
                <QuizModal
                    questions={podcastQuizQuestions}
                    onClose={() => setShowQuiz(false)}
                    onComplete={handleQuizComplete}
                />
            )}
        </div>
    );
}
