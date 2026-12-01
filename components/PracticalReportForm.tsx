'use client';

import { useState } from 'react';
import { FileText, Download, Upload, CheckCircle2, Loader2, Sparkles, BookOpen, Info } from 'lucide-react';
import { useGameStore } from '@/lib/store';

const TRACKING_PILLARS = [
    'Presença nas aulas síncronas',
    'Entrega das atividades de cada módulo',
    'Feedback e orientações pedagógicas',
    'Participação nos plantões de dúvidas',
    'Desenvolvimento das atividades práticas',
    'Produção de registros e materiais educativos',
    'Elaboração dos relatórios de atividades práticas',
];

const TEMPLATE_TEXT = `RELATÓRIO DE ATIVIDADE PRÁTICA – PROJETO RESISTÊNCIA
(Substituição de Atividades Práticas em Atraso)

1. IDENTIFICAÇÃO DA AÇÃO
- Título da Ação/Projeto: 
- Escola / Comunidade / Município: 
- Público Participante (turma, faixa etária, quantidade aproximada): 

2. DESCRIÇÃO DAS AÇÕES REALIZADAS
(Orientações: Descreva detalhadamente o que foi realizado, os objetivos da atividade e sua relação com a Educação Patrimonial e a memória local.)

3. METODOLOGIA UTILIZADA
(Orientações: Explique passo a passo como a atividade foi conduzida —ex.: oficina, contação de histórias, aula de campo, roda de conversa, produção de materiais educativos.)

4. RESULTADOS OBSERVADOS
(Orientações: Apresente os resultados percebidos no engajamento dos participantes, aprendizagens construídas e impactos na escola ou comunidade.)

5. REFLEXÕES PEDAGÓGICAS
(Orientações: Reflita sobre os desafios enfrentados, os acertos e como os conteúdos do Projeto Resistência foram apropriados no seu contexto local.)

6. EVIDÊNCIAS PRODUZIDAS
(Orientações: Liste fotos, vídeos, áudios, planos de aula, desenhos, relatos ou links de materiais produzidos. Anexe o arquivo comprobatório na plataforma.)
`;

export default function PracticalReportForm() {
    const completedNodes = useGameStore(state => state.completedNodes);
    const completeNode = useGameStore(state => state.completeNode);
    const addEducoins = useGameStore(state => state.addEducoins);
    const addXp = useGameStore(state => state.addXp);

    const alreadySubmitted = completedNodes.includes('rec-relatorio-pratico');

    const [title, setTitle] = useState('');
    const [contextInfo, setContextInfo] = useState('');
    const [actionsDesc, setActionsDesc] = useState('');
    const [methodology, setMethodology] = useState('');
    const [results, setResults] = useState('');
    const [reflections, setReflections] = useState('');
    const [evidencesNotes, setEvidencesNotes] = useState('');
    const [file, setFile] = useState<File | null>(null);

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState(false);

    const handleDownloadTemplate = () => {
        const blob = new Blob([TEMPLATE_TEXT], { type: 'text/plain;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'Modelo_Relatorio_Atividade_Pratica_Projeto_Resistencia.txt';
        a.click();
        URL.revokeObjectURL(url);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            const formattedReport = [
                `=== RELATÓRIO DE ATIVIDADE PRÁTICA – PROJETO RESISTÊNCIA ===`,
                `Título da Ação: ${title}`,
                `Escola / Comunidade / Público: ${contextInfo}`,
                ``,
                `1. DESCRIÇÃO DAS AÇÕES:\n${actionsDesc}`,
                ``,
                `2. METODOLOGIA UTILIZADA:\n${methodology}`,
                ``,
                `3. RESULTADOS OBSERVADOS:\n${results}`,
                ``,
                `4. REFLEXÕES PEDAGÓGICAS:\n${reflections}`,
                ``,
                `5. EVIDÊNCIAS PRODUZIDAS (Links / Registros):\n${evidencesNotes || 'Conforme arquivo em anexo.'}`,
            ].join('\n');

            const formData = new FormData();
            formData.append('type', 'report');
            formData.append('moduleId', 'recuperacao');
            formData.append('nodeId', 'rec-relatorio-pratico');
            formData.append('content', formattedReport);
            if (file) {
                formData.append('file', file);
            }

            const res = await fetch('/api/activity/submit', {
                method: 'POST',
                body: formData,
            });

            if (!res.ok) {
                const errData = await res.json().catch(() => null);
                throw new Error(errData?.error || 'Erro ao enviar o relatório.');
            }

            if (!alreadySubmitted) {
                await fetch('/api/progress', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        moduleId: 'recuperacao',
                        nodeId: 'rec-relatorio-pratico',
                        reward: 150,
                    }),
                });
                completeNode('rec-relatorio-pratico');
                addEducoins(150);
                addXp(250);
            }

            setSuccess(true);
        } catch (err: any) {
            setError(err.message || 'Erro inesperado ao enviar relatório.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="space-y-6">
            {/* Orientation & Pedagogical Context Box */}
            <div className="bg-white rounded-3xl p-6 md:p-8 shadow-sm border border-amber-200 space-y-5">
                <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                    <div className="space-y-2">
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-100 text-amber-800 text-xs font-extrabold uppercase tracking-wider">
                            <Sparkles size={14} />
                            Substitui Todas as Atividades Práticas em Atraso
                        </div>
                        <h2 className="text-2xl font-extrabold text-brand-secondary">
                            Relatório de Atividade Prática – Projeto Resistência
                        </h2>
                        <p className="text-sm text-gray-600 leading-relaxed max-w-3xl">
                            A nota deste relatório <strong>substitui todas as outras notas de atividades práticas que estiverem faltando</strong>. Preencha o template orientado abaixo registrando suas ações, metodologia, resultados observados, reflexões pedagógicas e evidências produzidas.
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={handleDownloadTemplate}
                        className="px-4 py-2.5 rounded-xl bg-brand-secondary/10 text-brand-secondary hover:bg-brand-secondary/20 font-bold text-xs flex items-center gap-2 transition shrink-0"
                    >
                        <Download size={16} />
                        Baixar Modelo (.txt)
                    </button>
                </div>

                {/* Section 3.3 Reference */}
                <div className="bg-stone-50 rounded-2xl p-5 border border-stone-200 space-y-3">
                    <div className="flex items-center gap-2 text-brand-secondary font-bold text-sm">
                        <BookOpen size={17} className="text-brand-primary" />
                        <span>Critérios e Evidências de Aprendizagem (Item 3.3)</span>
                    </div>
                    <p className="text-xs text-gray-600 leading-relaxed">
                        A documentação das aprendizagens acompanha sua trajetória no curso a partir dos seguintes instrumentos, consolidados neste relatório para avaliar a apropriação dos conteúdos e sua aplicação nos contextos locais:
                    </p>
                    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2 pt-1">
                        {TRACKING_PILLARS.map((item) => (
                            <div key={item} className="flex items-center gap-2 text-xs text-gray-700 bg-white px-3 py-2 rounded-lg border border-stone-100">
                                <span className="w-1.5 h-1.5 rounded-full bg-brand-primary shrink-0" />
                                <span>{item}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Confirmation banner if already submitted */}
            {(alreadySubmitted || success) && (
                <div className="bg-green-50 border border-green-200 rounded-2xl p-5 flex items-start gap-3 text-green-800">
                    <CheckCircle2 className="text-green-600 shrink-0 mt-0.5" size={24} />
                    <div>
                        <h3 className="font-bold text-base">Relatório de Atividade Prática Registrado!</h3>
                        <p className="text-sm text-green-700">
                            Seu relatório foi enviado e registrado para substituir as atividades práticas pendentes. Se desejar atualizar ou reenviar com novos anexos, basta preencher e enviar novamente abaixo.
                        </p>
                    </div>
                </div>
            )}

            {/* Guided Template Form */}
            <form onSubmit={handleSubmit} className="bg-white rounded-3xl p-6 md:p-8 shadow-sm border border-gray-100 space-y-6">
                <div className="flex items-center gap-2 border-b border-gray-100 pb-4">
                    <FileText className="text-brand-primary" size={22} />
                    <h3 className="text-lg font-bold text-brand-secondary">Template Orientado de Preenchimento</h3>
                </div>

                <div className="grid md:grid-cols-2 gap-5">
                    <div>
                        <label className="block text-sm font-bold text-gray-700 mb-1">
                            Título da Ação / Prática Desenvolvida *
                        </label>
                        <input
                            type="text"
                            required
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            placeholder="Ex.: Roda de Memória e Mapeamento Cultural na Escola"
                            className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-brand-primary/40 outline-none text-sm"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-bold text-gray-700 mb-1">
                            Escola, Comunidade e Público Participante *
                        </label>
                        <input
                            type="text"
                            required
                            value={contextInfo}
                            onChange={(e) => setContextInfo(e.target.value)}
                            placeholder="Ex.: Escola Estadual X, Arraias-TO • 28 estudantes do 7º ano"
                            className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-brand-primary/40 outline-none text-sm"
                        />
                    </div>
                </div>

                <div>
                    <label className="block text-sm font-bold text-gray-700 mb-1">
                        1. Descrição das Ações Realizadas *
                    </label>
                    <p className="text-xs text-gray-500 mb-2 flex items-center gap-1">
                        <Info size={13} />
                        Descreva o que foi desenvolvido, os objetivos pedagógicos e a conexão com o patrimônio cultural local.
                    </p>
                    <textarea
                        required
                        value={actionsDesc}
                        onChange={(e) => setActionsDesc(e.target.value)}
                        placeholder="Relate as etapas executadas na prática..."
                        className="w-full p-4 rounded-xl border border-gray-200 focus:ring-2 focus:ring-brand-primary/40 outline-none text-sm h-28 resize-y"
                    />
                </div>

                <div>
                    <label className="block text-sm font-bold text-gray-700 mb-1">
                        2. Metodologia Utilizada *
                    </label>
                    <p className="text-xs text-gray-500 mb-2 flex items-center gap-1">
                        <Info size={13} />
                        Explique como a prática foi conduzida (ex.: oficina, contação de histórias, aula de campo, entrevista com mestres, material educativo).
                    </p>
                    <textarea
                        required
                        value={methodology}
                        onChange={(e) => setMethodology(e.target.value)}
                        placeholder="Detalhe os procedimentos, recursos e dinâmicas utilizadas..."
                        className="w-full p-4 rounded-xl border border-gray-200 focus:ring-2 focus:ring-brand-primary/40 outline-none text-sm h-28 resize-y"
                    />
                </div>

                <div className="grid md:grid-cols-2 gap-5">
                    <div>
                        <label className="block text-sm font-bold text-gray-700 mb-1">
                            3. Resultados Observados *
                        </label>
                        <p className="text-xs text-gray-500 mb-2">
                            Engajamento dos participantes, aprendizados construídos e impacto no contexto local.
                        </p>
                        <textarea
                            required
                            value={results}
                            onChange={(e) => setResults(e.target.value)}
                            placeholder="Descreva os principais resultados observados..."
                            className="w-full p-4 rounded-xl border border-gray-200 focus:ring-2 focus:ring-brand-primary/40 outline-none text-sm h-28 resize-y"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-bold text-gray-700 mb-1">
                            4. Reflexões Pedagógicas *
                        </label>
                        <p className="text-xs text-gray-500 mb-2">
                            Análise sobre apropriação dos conteúdos do curso, desafios e aprendizados docentes.
                        </p>
                        <textarea
                            required
                            value={reflections}
                            onChange={(e) => setReflections(e.target.value)}
                            placeholder="Compartilhe sua análise crítica e reflexões..."
                            className="w-full p-4 rounded-xl border border-gray-200 focus:ring-2 focus:ring-brand-primary/40 outline-none text-sm h-28 resize-y"
                        />
                    </div>
                </div>

                <div className="bg-gray-50 p-5 rounded-2xl border border-gray-200 space-y-4">
                    <div>
                        <label className="block text-sm font-bold text-gray-700 mb-1">
                            5. Evidências Produzidas (Links, Registros ou Descrição)
                        </label>
                        <textarea
                            value={evidencesNotes}
                            onChange={(e) => setEvidencesNotes(e.target.value)}
                            placeholder="Informe links (Drive, YouTube, Padlet) ou descreva os registros fotográficos, planos de aula e materiais educativos produzidos..."
                            className="w-full p-3 rounded-xl border border-gray-200 bg-white focus:ring-2 focus:ring-brand-primary/40 outline-none text-sm h-20 resize-y"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-bold text-gray-700 mb-1.5">
                            Anexar Arquivo Comprobatório (Opcional — PDF, Imagem, Áudio ou ZIP)
                        </label>
                        <div className="flex items-center gap-3">
                            <label className="cursor-pointer inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-gray-300 hover:bg-gray-100 text-sm font-medium text-gray-700 transition">
                                <Upload size={16} />
                                {file ? file.name : 'Selecionar arquivo de evidência'}
                                <input
                                    type="file"
                                    onChange={(e) => setFile(e.target.files?.[0] || null)}
                                    className="hidden"
                                />
                            </label>
                            {file && (
                                <button
                                    type="button"
                                    onClick={() => setFile(null)}
                                    className="text-xs text-red-500 hover:underline"
                                >
                                    Remover
                                </button>
                            )}
                        </div>
                    </div>
                </div>

                {error && (
                    <p className="text-sm text-red-600 bg-red-50 p-3 rounded-xl">{error}</p>
                )}

                <button
                    type="submit"
                    disabled={loading}
                    className="w-full md:w-auto px-8 py-4 rounded-2xl bg-brand-primary text-white font-extrabold text-sm md:text-base hover:bg-brand-primary/90 transition shadow-lg shadow-brand-primary/20 flex items-center justify-center gap-2 disabled:opacity-50"
                >
                    {loading ? (
                        <>
                            <Loader2 className="animate-spin" size={20} />
                            Enviando Relatório...
                        </>
                    ) : (
                        <>
                            <CheckCircle2 size={20} />
                            {alreadySubmitted || success ? 'Reenviar / Atualizar Relatório Prático' : 'Enviar Relatório de Atividade Prática'}
                        </>
                    )}
                </button>
            </form>
        </div>
    );
}
