'use client';

import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import Link from 'next/link';
import { ChevronLeft, User as UserIcon, Award, RotateCcw, CheckCircle2, ArrowRight } from 'lucide-react';
import { CourseGradeSummary, REGULAR_MODULES } from '@/lib/grades';

const MODULE_NAMES: Record<(typeof REGULAR_MODULES)[number], string> = {
    modulo1: 'Etapa 01: Direito à Memória',
    modulo2: 'Etapa 02: Memória e Paisagem',
    modulo3: 'Etapa 03: Educação Patrimonial',
    modulo4: 'Etapa 04: Gestão do Patrimônio',
};

export default function ProfilePage() {
    const { data: session } = useSession();
    const [courseGrade, setCourseGrade] = useState<CourseGradeSummary | null>(null);
    const [practicalStats, setPracticalStats] = useState<{ completed: number; total: number } | null>(null);

    useEffect(() => {
        if (session?.user) {
            fetch('/api/student/grades')
                .then((res) => (res.ok ? res.json() : null))
                .then((data) => {
                    if (data) {
                        setCourseGrade(data.courseGrade);
                        setPracticalStats({
                            completed: data.practicalCompleted ?? 0,
                            total: data.practicalTotal ?? 18,
                        });
                    }
                })
                .catch((err) => console.error('Error loading profile grades:', err));
        }
    }, [session]);

    return (
        <div className="space-y-6 max-w-5xl mx-auto pb-12">
            <div className="flex items-center gap-4">
                <Link href="/dashboard" className="p-2 hover:bg-gray-100 rounded-full transition">
                    <ChevronLeft size={24} className="text-gray-600" />
                </Link>
                <h1 className="text-3xl font-bold font-sans text-brand-secondary">Meu Perfil</h1>
            </div>

            <div className="bg-gradient-to-r from-brand-secondary to-brand-primary p-8 rounded-3xl text-white shadow-xl mb-8">
                <div className="flex flex-col md:flex-row items-center gap-6">
                    <div className="w-24 h-24 rounded-full bg-white overflow-hidden border-4 border-brand-accent flex items-center justify-center flex-shrink-0 text-brand-primary">
                        {session?.user?.image ? (
                            <img src={session.user.image} alt="Avatar do usuário" className="w-full h-full object-cover" />
                        ) : (
                            <UserIcon size={40} />
                        )}
                    </div>
                    <div>
                        <h2 className="text-2xl font-bold mb-2">Olá, {session?.user?.name || 'Viajante'}!</h2>
                        <p className="opacity-90 max-w-xl">Bem-vindo ao seu perfil. Aqui você pode acompanhar sua jornada pelo cerrado, pelos saberes tradicionais e consultar sua nota final no curso.</p>
                    </div>
                </div>
            </div>

            {/* Boletim / Nota Final do Curso */}
            {courseGrade && (
                <div className="bg-white p-6 md:p-8 rounded-3xl shadow-sm border border-gray-100 space-y-6">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-gray-100 pb-5">
                        <div>
                            <h3 className="text-xl font-bold text-brand-secondary flex items-center gap-2">
                                <Award className="text-brand-primary" size={22} />
                                Boletim e Nota do Curso
                            </h3>
                            <p className="text-xs text-gray-500 mt-0.5">
                                Origem da nota final: <strong>{courseGrade.gradeSourceLabel}</strong>
                            </p>
                        </div>

                        <div className="flex items-center gap-3">
                            {courseGrade.usedRecovery && (
                                <span className="px-3 py-1 rounded-full bg-amber-100 text-amber-800 text-xs font-extrabold flex items-center gap-1">
                                    <RotateCcw size={13} /> Recuperação Substituiu o Curso
                                </span>
                            )}
                            <div className="px-4 py-2 rounded-2xl bg-brand-secondary text-white font-black text-xl">
                                {courseGrade.finalScore !== null ? `${courseGrade.finalScore}%` : '--'}
                            </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                        {REGULAR_MODULES.map((modId) => {
                            const scoreObj = courseGrade.moduleScores[modId];
                            return (
                                <div key={modId} className="p-4 rounded-2xl bg-gray-50 border border-gray-100">
                                    <p className="text-xs font-bold text-gray-500">{MODULE_NAMES[modId]}</p>
                                    <p className={`text-xl font-black mt-1 ${courseGrade.usedRecovery ? 'text-gray-400 line-through' : 'text-brand-secondary'}`}>
                                        {scoreObj ? `${scoreObj.score}%` : 'Não realizada'}
                                    </p>
                                </div>
                            );
                        })}
                    </div>

                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-amber-50/70 border border-amber-200 rounded-2xl p-4">
                        <div className="text-sm text-amber-950">
                            {courseGrade.usedRecovery && courseGrade.recoveryResult ? (
                                <p className="flex items-center gap-2 font-semibold">
                                    <CheckCircle2 size={18} className="text-emerald-600 shrink-0" />
                                    Nota da Recuperação ({courseGrade.recoveryResult.score}%) está substituindo integralmente a nota de todo o curso.
                                </p>
                            ) : (
                                <p>
                                    <strong>Atividades atrasadas?</strong> Você entregou {practicalStats?.completed ?? 0} de {practicalStats?.total ?? 18} aulas práticas. Caso precise, realize o Módulo de Recuperação.
                                </p>
                            )}
                        </div>
                        <Link
                            href="/dashboard/recuperacao"
                            className="shrink-0 inline-flex items-center gap-1.5 px-4 py-2 bg-brand-primary text-white text-xs font-bold rounded-xl hover:bg-brand-primary/90 transition"
                        >
                            Acessar Recuperação <ArrowRight size={14} />
                        </Link>
                    </div>
                </div>
            )}

            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                <h3 className="text-xl font-bold text-gray-800 mb-4">Informações da Conta</h3>
                <div className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-500">Nome</label>
                        <p className="font-semibold text-gray-800">{session?.user?.name || 'Não informado'}</p>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-500">E-mail</label>
                        <p className="font-semibold text-gray-800">{session?.user?.email || 'Não informado'}</p>
                    </div>
                </div>
            </div>
        </div>
    );
}
