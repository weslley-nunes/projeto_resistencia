'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Loader2, CheckCircle, ArrowLeft, AlertCircle, Building2, MapPin, ShieldCheck, Calendar } from 'lucide-react';
import Link from 'next/link';

const PCD_TYPES = [
    'Deficiência física',
    'Pessoa surda ou com deficiência auditiva',
    'Deficiência visual',
    'Deficiência intelectual',
    'Pessoa com surdocegueira',
    'Deficiência múltipla',
    'Transtorno do Espectro Autista (TEA)',
];

const CITY_TO_SRE: Record<string, string> = {
    'Natividade': 'SRE de Porto Nacional',
    'Porto Nacional': 'SRE de Porto Nacional',
    'Chapada da Natividade': 'SRE de Porto Nacional',
    'Mateiros': 'SRE de Palmas',
    'São Félix do Tocantins': 'SRE de Palmas',
    'Palmas': 'SEDUC - Sede / SRE Palmas',
};

export default function RegistrationPage() {
    const [formData, setFormData] = useState({
        name: '',
        rg: '',
        email: '',
        cpf: '',
        phone: '',
        isSeduc: 'true',
        sre: '',
        city: '',
        originProfile: '',
        school: '',
        jobTitle: '',
        teachingTime: '',
        educationLevel: '',
        trainingArea: '',
        quotaType: 'AMPLA',
        pcdCid: '',
        pcdTypes: [] as string[],
        pcdSelfDeclared: false,
        acceptedTerms: false,
        file: null as File | null
    });

    const [isLoading, setIsLoading] = useState(false);
    const [success, setSuccess] = useState(false);
    const [error, setError] = useState('');

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        if (name === 'city') {
            const suggestedSre = CITY_TO_SRE[value] || formData.sre;
            setFormData(prev => ({ ...prev, city: value, sre: suggestedSre }));
            return;
        }
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const togglePcdType = (label: string) => {
        setFormData(prev => ({
            ...prev,
            pcdTypes: prev.pcdTypes.includes(label)
                ? prev.pcdTypes.filter(t => t !== label)
                : [...prev.pcdTypes, label]
        }));
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const selected = e.target.files?.[0];
        if (!selected) return;

        if (selected.type !== 'application/pdf' && !selected.name.toLowerCase().endsWith('.pdf')) {
            setError('O arquivo deve estar exclusivamente no formato PDF.');
            return;
        }
        if (selected.size > 7 * 1024 * 1024) {
            setError('O arquivo PDF excede o limite máximo de 7 MB estabelecido no Edital nº 005/2026.');
            return;
        }
        setError('');
        setFormData(prev => ({ ...prev, file: selected }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setError('');

        if (!formData.acceptedTerms) {
            setError('É obrigatório aceitar os termos do Edital nº 005/2026, cessão de imagem/voz e LGPD.');
            setIsLoading(false);
            return;
        }

        if (formData.quotaType === 'PCD') {
            if (!formData.pcdSelfDeclared || formData.pcdTypes.length === 0 || !formData.pcdCid.trim()) {
                setError('Para concorrer às vagas PcD, preencha a Autodeclaração online (tipo de deficiência, CID e confirmação).');
                setIsLoading(false);
                return;
            }
        }

        if (!formData.file) {
            setError('Por favor, anexe o arquivo PDF único com RG, CPF, Certidão de Quitação Eleitoral e demais comprovações (máx. 7MB).');
            setIsLoading(false);
            return;
        }

        try {
            const data = new FormData();
            data.append('name', formData.name);
            data.append('rg', formData.rg);
            data.append('email', formData.email);
            data.append('cpf', formData.cpf);
            data.append('phone', formData.phone);
            data.append('isSeduc', formData.isSeduc);
            data.append('sre', formData.sre);
            data.append('city', formData.city);
            data.append('originProfile', formData.originProfile);
            data.append('school', formData.school);
            data.append('jobTitle', formData.jobTitle);
            data.append('teachingTime', formData.teachingTime);
            data.append('educationLevel', formData.educationLevel);
            data.append('trainingArea', formData.trainingArea);
            data.append('quotaType', formData.quotaType);
            if (formData.quotaType === 'PCD') {
                data.append('pcdDetails', `CID: ${formData.pcdCid} | Tipos: ${formData.pcdTypes.join(', ')}`);
            }
            data.append('file', formData.file);
            data.append('edition', 'ETAPA_2');

            const res = await fetch('/api/registration', {
                method: 'POST',
                body: data
            });

            if (res.ok) {
                setSuccess(true);
            } else {
                const msg = await res.text();
                try {
                    const jsonError = JSON.parse(msg);
                    setError(jsonError.error ? `Erro: ${jsonError.error}` : msg);
                } catch {
                    if (msg.includes('already registered')) {
                        setError('CPF ou Email já cadastrados nesta seleção.');
                    } else if (msg.includes('Missing required fields')) {
                        setError('Preencha todos os campos obrigatórios marcados com *.');
                    } else {
                        setError(`Erro ao enviar inscrição: ${msg}`);
                    }
                }
            }
        } catch {
            setError('Erro de conexão. Tente novamente.');
        } finally {
            setIsLoading(false);
        }
    };

    if (success) {
        return (
            <div className="min-h-screen bg-[#FDFBF7] flex items-center justify-center p-6">
                <motion.div
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="bg-white rounded-3xl p-10 max-w-md w-full text-center shadow-[0_8px_30px_rgb(0,0,0,0.12)] border border-stone-100"
                >
                    <div className="w-24 h-24 bg-green-50 rounded-full flex items-center justify-center mx-auto mb-6">
                        <CheckCircle className="text-green-600 w-12 h-12" />
                    </div>
                    <h2 className="text-3xl font-bold text-brand-secondary mb-4 font-sans">Inscrição Confirmada!</h2>
                    <p className="text-stone-600 mb-8 leading-relaxed">
                        Sua inscrição no <strong>Edital nº 005/2026 (Etapa II)</strong> foi registrada com sucesso. Acompanhe os resultados em <strong>14 e 15/12/2026</strong> e fique atento ao seu e-mail (inclusive caixa de spam).
                    </p>
                    <Link
                        href="/"
                        className="inline-block px-8 py-4 bg-brand-primary text-white font-bold rounded-2xl hover:bg-brand-primary/90 hover:-translate-y-1 transition-all duration-300 shadow-lg shadow-brand-primary/20"
                    >
                        Voltar ao Início
                    </Link>
                </motion.div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#FDFBF7] font-sans selection:bg-brand-primary/20">
            {/* Header */}
            <nav className="bg-brand-secondary text-white sticky top-0 z-50 backdrop-blur-md bg-opacity-95 shadow-md">
                <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                        <Link href="/" className="p-2 hover:bg-white/10 rounded-full transition-colors">
                            <ArrowLeft size={24} />
                        </Link>
                        <div>
                            <h1 className="font-bold text-xl tracking-tight">Projeto Resistência — Etapa II</h1>
                            <p className="text-xs text-brand-accent/90 font-medium tracking-wide">EDITAL Nº 005/2026 • REABERTURA DAS INSCRIÇÕES</p>
                        </div>
                    </div>
                    <span className="hidden sm:inline-block px-3 py-1 rounded-full bg-brand-primary/25 border border-brand-primary/40 text-brand-accent text-xs font-bold">
                        225h • Gratuito (EaD + Prática)
                    </span>
                </div>
            </nav>

            <main className="max-w-4xl mx-auto p-6 py-10 my-4">
                <motion.div
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ duration: 0.4 }}
                    className="bg-white rounded-[2.5rem] shadow-[0_8px_40px_rgb(0,0,0,0.06)] border border-stone-100 overflow-hidden"
                >
                    {/* Form Header */}
                    <div className="bg-gradient-to-br from-stone-50 to-white p-8 md:p-10 border-b border-stone-100 space-y-5">
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-primary/10 text-brand-primary text-xs font-extrabold uppercase tracking-wider">
                            Edital nº 005/2026 • Etapa II Aberta
                        </div>
                        <h1 className="text-3xl font-extrabold text-brand-secondary tracking-tight">
                            Ficha de Inscrição — Reabertura (Etapa II)
                        </h1>
                        <p className="text-stone-600 max-w-3xl text-base leading-relaxed">
                            Destinado a técnicos, professores, Agentes de Governança da PNEERQ, Técnicos do Currículo e Multiplicadores vinculados à <strong>SEDUC-TO</strong> (SRE de Porto Nacional e SRE de Palmas). Os campos com <strong>*</strong> são obrigatórios.
                        </p>

                        {/* Cronograma Rápido */}
                        <div className="grid sm:grid-cols-3 gap-3 pt-2">
                            <div className="bg-white p-3.5 rounded-2xl border border-stone-200 flex items-center gap-3">
                                <Calendar className="text-brand-primary shrink-0" size={20} />
                                <div>
                                    <p className="text-[11px] uppercase font-bold text-stone-400">Inscrições</p>
                                    <p className="text-xs font-bold text-brand-secondary">01/12 a 11/12/2026</p>
                                </div>
                            </div>
                            <div className="bg-white p-3.5 rounded-2xl border border-stone-200 flex items-center gap-3">
                                <Building2 className="text-brand-primary shrink-0" size={20} />
                                <div>
                                    <p className="text-[11px] uppercase font-bold text-stone-400">Vagas do Edital</p>
                                    <p className="text-xs font-bold text-brand-secondary">30 + 20 CR + 30 SEDUC</p>
                                </div>
                            </div>
                            <div className="bg-white p-3.5 rounded-2xl border border-stone-200 flex items-center gap-3">
                                <MapPin className="text-brand-primary shrink-0" size={20} />
                                <div>
                                    <p className="text-[11px] uppercase font-bold text-stone-400">Período do Curso</p>
                                    <p className="text-xs font-bold text-brand-secondary">02/01 a 14/05/2027</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="p-8 md:p-10">
                        <form onSubmit={handleSubmit} className="space-y-10">

                            {/* 01. Dados Pessoais */}
                            <section>
                                <div className="flex items-center gap-3 mb-6">
                                    <span className="w-10 h-10 rounded-xl bg-brand-primary/10 text-brand-primary flex items-center justify-center font-bold">01</span>
                                    <div>
                                        <h3 className="text-xl font-bold text-brand-secondary">Dados Pessoais</h3>
                                        <p className="text-xs text-stone-500">Utilizados para identificação e emissão do certificado digital (Item 7.1)</p>
                                    </div>
                                </div>
                                <div className="grid md:grid-cols-2 gap-x-8 gap-y-6">
                                    <div className="group md:col-span-2">
                                        <label className="block text-sm font-semibold text-stone-700 mb-2">Nome Completo *</label>
                                        <input
                                            name="name"
                                            required
                                            value={formData.name}
                                            onChange={handleChange}
                                            className="w-full px-5 py-4 rounded-2xl border border-stone-200 bg-stone-50 focus:bg-white focus:ring-[3px] focus:ring-brand-primary/10 focus:border-brand-primary outline-none transition-all placeholder:text-stone-400 font-medium text-black"
                                            placeholder="Digite seu nome completo sem abreviações"
                                        />
                                    </div>
                                    <div className="group">
                                        <label className="block text-sm font-semibold text-stone-700 mb-2">RG (Registro Geral) *</label>
                                        <input
                                            name="rg"
                                            required
                                            value={formData.rg}
                                            onChange={handleChange}
                                            className="w-full px-5 py-4 rounded-2xl border border-stone-200 bg-stone-50 focus:bg-white focus:ring-[3px] focus:ring-brand-primary/10 focus:border-brand-primary outline-none transition-all placeholder:text-stone-400 font-medium text-black"
                                            placeholder="Número do RG e órgão emissor"
                                        />
                                    </div>
                                    <div className="group">
                                        <label className="block text-sm font-semibold text-stone-700 mb-2">CPF *</label>
                                        <input
                                            name="cpf"
                                            required
                                            value={formData.cpf}
                                            onChange={handleChange}
                                            className="w-full px-5 py-4 rounded-2xl border border-stone-200 bg-stone-50 focus:bg-white focus:ring-[3px] focus:ring-brand-primary/10 focus:border-brand-primary outline-none transition-all placeholder:text-stone-400 font-medium text-black"
                                            placeholder="000.000.000-00"
                                        />
                                    </div>
                                    <div className="group">
                                        <label className="block text-sm font-semibold text-stone-700 mb-2">E-mail *</label>
                                        <input
                                            name="email"
                                            type="email"
                                            required
                                            value={formData.email}
                                            onChange={handleChange}
                                            className="w-full px-5 py-4 rounded-2xl border border-stone-200 bg-stone-50 focus:bg-white focus:ring-[3px] focus:ring-brand-primary/10 focus:border-brand-primary outline-none transition-all placeholder:text-stone-400 font-medium text-black"
                                            placeholder="seu@email.com"
                                        />
                                    </div>
                                    <div className="group">
                                        <label className="block text-sm font-semibold text-stone-700 mb-2">Telefone / WhatsApp *</label>
                                        <input
                                            name="phone"
                                            required
                                            value={formData.phone}
                                            onChange={handleChange}
                                            className="w-full px-5 py-4 rounded-2xl border border-stone-200 bg-stone-50 focus:bg-white focus:ring-[3px] focus:ring-brand-primary/10 focus:border-brand-primary outline-none transition-all placeholder:text-stone-400 font-medium text-black"
                                            placeholder="(63) 99999-9999"
                                        />
                                    </div>
                                </div>
                            </section>

                            <div className="h-px bg-stone-100" />

                            {/* 02. Origem, Local de Lotação e Vínculo SEDUC */}
                            <section>
                                <div className="flex items-center gap-3 mb-6">
                                    <span className="w-10 h-10 rounded-xl bg-brand-primary/10 text-brand-primary flex items-center justify-center font-bold">02</span>
                                    <div>
                                        <h3 className="text-xl font-bold text-brand-secondary">Origem, Local e Vínculo SEDUC</h3>
                                        <p className="text-xs text-stone-500">Selecione sua origem institucional, SRE e município previsto no Edital nº 005/2026</p>
                                    </div>
                                </div>

                                {/* Caixa de seleção: Vínculo SEDUC */}
                                <div className="bg-amber-50/70 p-5 rounded-3xl border border-amber-200 mb-6">
                                    <label className="block text-sm font-bold text-brand-secondary mb-3">
                                        Você é profissional vinculado à SEDUC-TO (Secretaria de Estado da Educação do Tocantins)? *
                                    </label>
                                    <div className="grid sm:grid-cols-2 gap-3">
                                        {[
                                            { val: 'true', title: 'Sim, sou da SEDUC-TO', desc: 'Unidades escolares, SREs, PNEERQ, Currículo ou Multiplicador' },
                                            { val: 'false', title: 'Não / Outro vínculo público', desc: 'Rede municipal, parceiro ou comunidade educacional' }
                                        ].map(opt => (
                                            <label
                                                key={opt.val}
                                                className={`flex items-start gap-3 p-4 rounded-2xl border cursor-pointer transition ${
                                                    formData.isSeduc === opt.val
                                                        ? 'bg-white border-brand-primary ring-2 ring-brand-primary/30 shadow-sm'
                                                        : 'bg-white/60 border-stone-200 hover:bg-white'
                                                }`}
                                            >
                                                <input
                                                    type="radio"
                                                    name="isSeduc"
                                                    value={opt.val}
                                                    checked={formData.isSeduc === opt.val}
                                                    onChange={handleChange}
                                                    required
                                                    className="mt-1 w-4 h-4 text-brand-primary"
                                                />
                                                <div>
                                                    <span className="block text-sm font-bold text-brand-secondary">{opt.title}</span>
                                                    <span className="text-xs text-stone-500">{opt.desc}</span>
                                                </div>
                                            </label>
                                        ))}
                                    </div>
                                </div>

                                <div className="grid md:grid-cols-2 gap-x-8 gap-y-6">
                                    <div className="group">
                                        <label className="block text-sm font-semibold text-stone-700 mb-2">Município de Lotação (Edital 005/2026) *</label>
                                        <select
                                            name="city"
                                            required
                                            value={formData.city}
                                            onChange={handleChange}
                                            className="w-full px-5 py-4 rounded-2xl border border-stone-200 bg-stone-50 focus:bg-white focus:ring-[3px] focus:ring-brand-primary/10 focus:border-brand-primary outline-none transition-all font-medium text-black"
                                        >
                                            <option value="">Selecione o município...</option>
                                            <optgroup label="SRE de Porto Nacional">
                                                <option value="Natividade">Natividade</option>
                                                <option value="Porto Nacional">Porto Nacional</option>
                                                <option value="Chapada da Natividade">Chapada da Natividade</option>
                                            </optgroup>
                                            <optgroup label="SRE de Palmas">
                                                <option value="Mateiros">Mateiros</option>
                                                <option value="São Félix do Tocantins">São Félix do Tocantins</option>
                                                <option value="Palmas">Palmas (Sede SEDUC / SRE Palmas)</option>
                                            </optgroup>
                                        </select>
                                    </div>

                                    <div className="group">
                                        <label className="block text-sm font-semibold text-stone-700 mb-2">Superintendência / Origem Institucional (SRE) *</label>
                                        <select
                                            name="sre"
                                            required
                                            value={formData.sre}
                                            onChange={handleChange}
                                            className="w-full px-5 py-4 rounded-2xl border border-stone-200 bg-stone-50 focus:bg-white focus:ring-[3px] focus:ring-brand-primary/10 focus:border-brand-primary outline-none transition-all font-medium text-black"
                                        >
                                            <option value="">Selecione a SRE / Origem...</option>
                                            <option value="SRE de Porto Nacional">SRE de Porto Nacional</option>
                                            <option value="SRE de Palmas">SRE de Palmas</option>
                                            <option value="SEDUC - Sede / SRE Palmas">SEDUC - Sede / Equipe Central</option>
                                            <option value="Outra Rede / Parceiro">Outra Rede / Parceiro</option>
                                        </select>
                                    </div>

                                    <div className="group">
                                        <label className="block text-sm font-semibold text-stone-700 mb-2">Perfil de Origem no Edital *</label>
                                        <select
                                            name="originProfile"
                                            required
                                            value={formData.originProfile}
                                            onChange={handleChange}
                                            className="w-full px-5 py-4 rounded-2xl border border-stone-200 bg-stone-50 focus:bg-white focus:ring-[3px] focus:ring-brand-primary/10 focus:border-brand-primary outline-none transition-all font-medium text-black"
                                        >
                                            <option value="">Selecione seu perfil...</option>
                                            <option value="Professor(a) da Rede Estadual (SEDUC)">Professor(a) da Rede Estadual (SEDUC)</option>
                                            <option value="Agente de Governança da PNEERQ">Agente de Governança da PNEERQ</option>
                                            <option value="Técnico(a) do Currículo (SEDUC)">Técnico(a) do Currículo (SEDUC)</option>
                                            <option value="Multiplicador(a) da SEDUC">Multiplicador(a) da SEDUC (Item 4.2.9)</option>
                                            <option value="Técnico / Profissional de Unidade Escolar">Técnico / Profissional de Unidade Escolar</option>
                                        </select>
                                    </div>

                                    <div className="group">
                                        <label className="block text-sm font-semibold text-stone-700 mb-2">Unidade Escolar / Setor de Atuação *</label>
                                        <input
                                            name="school"
                                            required
                                            value={formData.school}
                                            onChange={handleChange}
                                            className="w-full px-5 py-4 rounded-2xl border border-stone-200 bg-stone-50 focus:bg-white focus:ring-[3px] focus:ring-brand-primary/10 focus:border-brand-primary outline-none transition-all placeholder:text-stone-400 font-medium text-black"
                                            placeholder="Nome da escola, SRE ou setor da SEDUC"
                                        />
                                    </div>

                                    <div className="group">
                                        <label className="block text-sm font-semibold text-stone-700 mb-2">Cargo / Função Atual *</label>
                                        <input
                                            name="jobTitle"
                                            required
                                            value={formData.jobTitle}
                                            onChange={handleChange}
                                            className="w-full px-5 py-4 rounded-2xl border border-stone-200 bg-stone-50 focus:bg-white focus:ring-[3px] focus:ring-brand-primary/10 focus:border-brand-primary outline-none transition-all placeholder:text-stone-400 font-medium text-black"
                                            placeholder="Ex: Professor de História, Técnico Pedagógico..."
                                        />
                                    </div>

                                    <div className="group">
                                        <label className="block text-sm font-semibold text-stone-700 mb-2">Tempo de Atuação / Docência *</label>
                                        <select
                                            name="teachingTime"
                                            required
                                            value={formData.teachingTime}
                                            onChange={handleChange}
                                            className="w-full px-5 py-4 rounded-2xl border border-stone-200 bg-stone-50 focus:bg-white focus:ring-[3px] focus:ring-brand-primary/10 focus:border-brand-primary outline-none transition-all font-medium text-black"
                                        >
                                            <option value="">Selecione...</option>
                                            <option value="0-2">0 a 2 anos</option>
                                            <option value="3-5">3 a 5 anos</option>
                                            <option value="6-10">6 a 10 anos</option>
                                            <option value="10+">Mais de 10 anos</option>
                                        </select>
                                    </div>

                                    <div className="group">
                                        <label className="block text-sm font-semibold text-stone-700 mb-2">Nível de Escolaridade *</label>
                                        <select
                                            name="educationLevel"
                                            required
                                            value={formData.educationLevel}
                                            onChange={handleChange}
                                            className="w-full px-5 py-4 rounded-2xl border border-stone-200 bg-stone-50 focus:bg-white focus:ring-[3px] focus:ring-brand-primary/10 focus:border-brand-primary outline-none transition-all font-medium text-black"
                                        >
                                            <option value="">Selecione...</option>
                                            <option value="Ensino Médio / Técnico">Ensino Médio / Técnico</option>
                                            <option value="Graduação / Licenciatura">Graduação / Licenciatura</option>
                                            <option value="Especialização">Especialização</option>
                                            <option value="Mestrado">Mestrado</option>
                                            <option value="Doutorado">Doutorado</option>
                                        </select>
                                    </div>

                                    <div className="group">
                                        <label className="block text-sm font-semibold text-stone-700 mb-2">Área de Formação *</label>
                                        <input
                                            name="trainingArea"
                                            required
                                            value={formData.trainingArea}
                                            onChange={handleChange}
                                            className="w-full px-5 py-4 rounded-2xl border border-stone-200 bg-stone-50 focus:bg-white focus:ring-[3px] focus:ring-brand-primary/10 focus:border-brand-primary outline-none transition-all placeholder:text-stone-400 font-medium text-black"
                                            placeholder="Ex: História, Geografia, Pedagogia..."
                                        />
                                    </div>
                                </div>
                            </section>

                            <div className="h-px bg-stone-100" />

                            {/* 03. Modalidade e Documentos */}
                            <section>
                                <div className="flex items-center gap-3 mb-6">
                                    <span className="w-10 h-10 rounded-xl bg-brand-primary/10 text-brand-primary flex items-center justify-center font-bold">03</span>
                                    <div>
                                        <h3 className="text-xl font-bold text-brand-secondary">Modalidade de Concorrência e Documentação</h3>
                                        <p className="text-xs text-stone-500">Reserva de 25% para ações afirmativas (10% Indígenas, 10% Quilombolas, 5% PcD)</p>
                                    </div>
                                </div>

                                <div className="space-y-6">
                                    <div className="bg-stone-50 p-6 rounded-3xl border border-stone-100">
                                        <label className="block text-sm font-semibold text-stone-700 mb-4 ml-1">Selecione a modalidade de concorrência *</label>
                                        <div className="grid md:grid-cols-2 gap-4">
                                            {[
                                                { id: 'AMPLA', label: 'Ampla Concorrência', desc: '75% das vagas gerais' },
                                                { id: 'INDIGENA', label: 'Cotas: Indígenas (10%)', desc: 'Requer Anexo II assinado no PDF único' },
                                                { id: 'QUILOMBOLA', label: 'Cotas: Quilombolas (10%)', desc: 'Requer Anexo I assinado no PDF único' },
                                                { id: 'PCD', label: 'Pessoa com Deficiência (5%)', desc: 'Autodeclaração online + Laudo (últimos 12 meses)' }
                                            ].map((option) => (
                                                <label
                                                    key={option.id}
                                                    className={`relative flex items-start p-4 border rounded-2xl cursor-pointer transition-all duration-200 ${formData.quotaType === option.id
                                                        ? 'border-brand-primary bg-white ring-2 ring-brand-primary shadow-lg shadow-brand-primary/10 z-10'
                                                        : 'border-stone-200 hover:border-brand-primary/30 hover:bg-white'
                                                        }`}
                                                >
                                                    <div className="flex items-center h-5 mt-1">
                                                        <input
                                                            type="radio"
                                                            name="quotaType"
                                                            value={option.id}
                                                            checked={formData.quotaType === option.id}
                                                            onChange={handleChange}
                                                            className="w-5 h-5 text-brand-primary border-gray-300 focus:ring-brand-primary"
                                                        />
                                                    </div>
                                                    <div className="ml-3">
                                                        <span className={`block font-bold text-base ${formData.quotaType === option.id ? 'text-brand-primary' : 'text-brand-secondary'}`}>{option.label}</span>
                                                        <span className="text-xs text-stone-500 font-medium">{option.desc}</span>
                                                    </div>
                                                </label>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Autodeclaração Online PcD (Item 5.6 / Anexo III) */}
                                    {formData.quotaType === 'PCD' && (
                                        <div className="bg-purple-50/70 border border-purple-200 rounded-3xl p-6 space-y-4">
                                            <div className="flex items-center gap-2 text-purple-900 font-bold">
                                                <ShieldCheck size={20} />
                                                <span>Anexo III — Autodeclaração Online para Pessoa com Deficiência (Item 5.6) *</span>
                                            </div>
                                            <p className="text-xs text-purple-800">
                                                Marque a(s) categoria(s) conforme o laudo médico especialista (emitido nos últimos 12 meses com CRM/RMS e CID, anexado no PDF único):
                                            </p>
                                            <div className="grid sm:grid-cols-2 gap-2">
                                                {PCD_TYPES.map((pcdLabel) => {
                                                    const checked = formData.pcdTypes.includes(pcdLabel);
                                                    return (
                                                        <label key={pcdLabel} className="flex items-center gap-2.5 bg-white p-3 rounded-xl border border-purple-100 cursor-pointer text-xs font-medium text-stone-700">
                                                            <input
                                                                type="checkbox"
                                                                checked={checked}
                                                                onChange={() => togglePcdType(pcdLabel)}
                                                                className="w-4 h-4 text-purple-600 rounded"
                                                            />
                                                            <span>{pcdLabel}</span>
                                                        </label>
                                                    );
                                                })}
                                            </div>
                                            <div>
                                                <label className="block text-xs font-bold text-purple-900 mb-1">Código CID constante no Laudo Médico *</label>
                                                <input
                                                    name="pcdCid"
                                                    value={formData.pcdCid}
                                                    onChange={handleChange}
                                                    placeholder="Ex: CID-10 F84.0"
                                                    className="w-full sm:w-64 px-4 py-2.5 rounded-xl border border-purple-200 bg-white text-sm text-black outline-none focus:ring-2 focus:ring-purple-400"
                                                />
                                            </div>
                                            <label className="flex items-start gap-2.5 text-xs text-purple-900 font-medium cursor-pointer pt-1">
                                                <input
                                                    type="checkbox"
                                                    checked={formData.pcdSelfDeclared}
                                                    onChange={(e) => setFormData(prev => ({ ...prev, pcdSelfDeclared: e.target.checked }))}
                                                    className="mt-0.5 w-4 h-4 text-purple-600 rounded"
                                                />
                                                <span>Declaro sob as penas da lei que as informações acima e o laudo médico anexado são verdadeiros. *</span>
                                            </label>
                                        </div>
                                    )}

                                    {/* Upload PDF Único */}
                                    <div className={`relative border-2 border-dashed rounded-3xl p-8 md:p-10 text-center transition-all duration-300 group cursor-pointer ${formData.file
                                        ? 'border-green-500 bg-green-50/50'
                                        : 'border-stone-300 hover:border-brand-primary/50 hover:bg-stone-50'
                                        }`}>
                                        <input
                                            name="file"
                                            type="file"
                                            accept=".pdf,application/pdf"
                                            required
                                            onChange={handleFileChange}
                                            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                                        />
                                        <div className="flex flex-col items-center gap-4 pointer-events-none">
                                            <div className={`w-16 h-16 rounded-full shadow-sm flex items-center justify-center transition-all duration-300 group-hover:scale-110 ${formData.file ? 'bg-green-100 text-green-600' : 'bg-white text-brand-primary'
                                                }`}>
                                                {formData.file ? (
                                                    <CheckCircle size={32} />
                                                ) : (
                                                    <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="17 8 12 3 7 8" /><line x1="12" x2="12" y1="3" y2="15" /></svg>
                                                )}
                                            </div>
                                            <div>
                                                <h4 className={`font-bold text-lg mb-1 ${formData.file ? 'text-green-800' : 'text-brand-secondary'}`}>
                                                    {formData.file ? formData.file.name : 'Anexar Documentação Única em PDF (Obrigatório) *'}
                                                </h4>
                                                <p className="text-sm text-stone-500 max-w-lg mx-auto">
                                                    {formData.file
                                                        ? `Arquivo selecionado (${(formData.file.size / (1024 * 1024)).toFixed(2)} MB). Clique novamente para alterar.`
                                                        : 'Item 5.4: Reúna em um único arquivo PDF (máx. 7 MB): RG, CPF, Certidão de Quitação Eleitoral (TSE) e, se cotista, Anexo I/II ou Laudo Médico.'}
                                                </p>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Aceite Obrigatório Edital + LGPD + Imagem/Voz */}
                                    <label className="flex items-start gap-3 p-5 rounded-2xl bg-stone-50 border border-stone-200 cursor-pointer hover:bg-stone-100/70 transition">
                                        <input
                                            type="checkbox"
                                            required
                                            checked={formData.acceptedTerms}
                                            onChange={(e) => setFormData(prev => ({ ...prev, acceptedTerms: e.target.checked }))}
                                            className="mt-1 w-5 h-5 text-brand-primary rounded shrink-0"
                                        />
                                        <span className="text-xs text-stone-600 leading-relaxed">
                                            <strong>Declaração de Aceite Obrigatório *:</strong> Declaro serem verdadeiras as informações prestadas (Item 5.2), aceito integralmente as normas do <strong>Edital nº 005/2026</strong>, autorizo a cessão de imagem e voz para fins educacionais nas redes de ensino público (Item 11.9) e estou ciente do tratamento dos dados nos termos da <strong>LGPD — Lei nº 13.709/2018</strong> (Item 11.11).
                                        </span>
                                    </label>
                                </div>
                            </section>

                            {error && (
                                <div className="bg-red-50 text-red-600 p-4 rounded-2xl text-center text-sm font-bold border border-red-100 flex items-center justify-center gap-2">
                                    <AlertCircle size={20} className="shrink-0" />
                                    {error}
                                </div>
                            )}

                            <div className="pt-4">
                                <button
                                    type="submit"
                                    disabled={isLoading}
                                    className="w-full py-5 bg-brand-primary text-white font-bold rounded-2xl text-lg hover:bg-brand-primary/90 transition-all shadow-xl shadow-brand-primary/20 hover:shadow-2xl hover:-translate-y-1 disabled:opacity-70 disabled:cursor-not-allowed disabled:transform-none flex items-center justify-center gap-3 relative overflow-hidden group"
                                >
                                    <span className="relative flex items-center gap-2">
                                        {isLoading ? <Loader2 className="animate-spin w-6 h-6" /> : 'Confirmar Inscrição — Etapa II'}
                                    </span>
                                </button>
                            </div>
                        </form>
                    </div>
                </motion.div>

                <footer className="text-center mt-16 text-brand-secondary/40 text-sm font-medium">
                    &copy; 2026 Projeto Resistência. Universidade Federal do Tocantins — Câmpus de Arraias.
                </footer>
            </main>
        </div>
    );
}
