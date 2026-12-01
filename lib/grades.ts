export const REGULAR_MODULES = ['modulo1', 'modulo2', 'modulo3', 'modulo4'] as const;
export type RegularModuleId = (typeof REGULAR_MODULES)[number];

export const RECOVERY_MODULE_ID = 'recuperacao' as const;
export const RECOVERY_CLASS_ID = 'recuperacao-pratica' as const;
export const PASSING_SCORE = 50;

export interface QuizResultLike {
    id?: string;
    moduleId: string;
    score: number;
    passed: boolean;
    completedAt?: string | Date;
}

export interface CourseGradeSummary {
    /** Nota final efetiva do curso (0-100). Se fez recuperação, usa a nota da recuperação. */
    finalScore: number | null;
    /** Se o cursista está aprovado com base na nota efetiva. */
    passed: boolean;
    /** Status consolidado do curso. */
    status: 'APROVADO' | 'REPROVADO' | 'PENDENTE';
    /** True se o cursista realizou a recuperação e esta substituiu a nota de todo o curso. */
    usedRecovery: boolean;
    /** Origem da nota final. */
    gradeSource: 'RECUPERACAO' | 'REGULAR';
    /** Rótulo legível da origem da nota. */
    gradeSourceLabel: string;
    /** Média regular dos 4 módulos (0-100) antes da recuperação. */
    regularAverage: number;
    /** Quantidade de módulos regulares com prova realizada (0 a 4). */
    completedRegularModules: number;
    /** Melhor resultado por módulo regular. */
    moduleScores: Record<RegularModuleId, QuizResultLike | null>;
    /** Melhor resultado da prova de recuperação, se realizada. */
    recoveryResult: QuizResultLike | null;
    /** Quantidade total de tentativas na recuperação. */
    recoveryAttempts: number;
}

function getTimestamp(date?: string | Date): number {
    if (!date) return 0;
    const t = new Date(date).getTime();
    return Number.isNaN(t) ? 0 : t;
}

function pickBestAttempt(results: QuizResultLike[]): QuizResultLike | null {
    if (!results || results.length === 0) return null;
    return results.reduce((best, current) => {
        if (current.score > best.score) return current;
        if (current.score === best.score && getTimestamp(current.completedAt) > getTimestamp(best.completedAt)) {
            return current;
        }
        return best;
    });
}

/**
 * Calcula a nota final do curso para um cursista.
 * Regra: caso o cursista tenha realizado a avaliação do Módulo de Recuperação
 * (moduleId === 'recuperacao'), a nota obtida na recuperação substitui
 * integralmente a nota de todo o curso.
 */
export function calculateCourseGrade(quizResults: QuizResultLike[] = []): CourseGradeSummary {
    const moduleScores: Record<RegularModuleId, QuizResultLike | null> = {
        modulo1: null,
        modulo2: null,
        modulo3: null,
        modulo4: null,
    };

    for (const modId of REGULAR_MODULES) {
        const modAttempts = quizResults.filter((q) => q.moduleId === modId);
        moduleScores[modId] = pickBestAttempt(modAttempts);
    }

    const completedRegularModules = REGULAR_MODULES.filter((modId) => moduleScores[modId] !== null).length;

    const regularSum = REGULAR_MODULES.reduce((acc, modId) => {
        return acc + (moduleScores[modId]?.score ?? 0);
    }, 0);
    const regularAverage = Math.round(regularSum / REGULAR_MODULES.length);

    const recoveryAttemptsList = quizResults.filter((q) => q.moduleId === RECOVERY_MODULE_ID);
    const recoveryResult = pickBestAttempt(recoveryAttemptsList);

    if (recoveryResult) {
        const passed = recoveryResult.passed || recoveryResult.score >= PASSING_SCORE;
        return {
            finalScore: recoveryResult.score,
            passed,
            status: passed ? 'APROVADO' : 'REPROVADO',
            usedRecovery: true,
            gradeSource: 'RECUPERACAO',
            gradeSourceLabel: 'Recuperação (Substitui o Curso)',
            regularAverage,
            completedRegularModules,
            moduleScores,
            recoveryResult,
            recoveryAttempts: recoveryAttemptsList.length,
        };
    }

    const hasAllModules = completedRegularModules === REGULAR_MODULES.length;
    const passed = hasAllModules && regularAverage >= PASSING_SCORE;
    const status: 'APROVADO' | 'REPROVADO' | 'PENDENTE' =
        completedRegularModules === 0
            ? 'PENDENTE'
            : hasAllModules
                ? (passed ? 'APROVADO' : 'REPROVADO')
                : 'PENDENTE';

    return {
        finalScore: completedRegularModules > 0 ? regularAverage : null,
        passed,
        status,
        usedRecovery: false,
        gradeSource: 'REGULAR',
        gradeSourceLabel: 'Regular (Etapas 1 a 4)',
        regularAverage,
        completedRegularModules,
        moduleScores,
        recoveryResult: null,
        recoveryAttempts: 0,
    };
}
