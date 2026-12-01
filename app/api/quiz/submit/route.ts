import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { prisma } from '@/lib/prisma';
import { authOptions } from '@/lib/auth';
import { calculateCourseGrade } from '@/lib/grades';

const FINAL_NODE_BY_MODULE: Record<string, string> = {
    modulo1: 'etapa1-final',
    modulo2: 'm2-quiz-final',
    modulo3: 'm3-quiz-final',
    modulo4: 'm4-quiz-final',
    recuperacao: 'rec-prova-final',
};

export async function POST(request: Request) {
    const session = await getServerSession(authOptions);

    if (!session || !session.user?.email) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    try {
        const { moduleId, score, passed } = await request.json();

        if (!moduleId || typeof score !== 'number') {
            return NextResponse.json({ error: 'Invalid payload' }, { status: 400 });
        }

        // Get user ID from email
        const user = await prisma.user.findUnique({
            where: { email: session.user.email }
        });

        if (!user) {
            return NextResponse.json({ error: 'User not found' }, { status: 404 });
        }

        // Save Quiz Result
        const result = await prisma.quizResult.create({
            data: {
                userId: user.id,
                moduleId,
                score: Math.round(score),
                passed: Boolean(passed),
            },
        });

        // Update User XP/Educoins and persist final node progress if passed
        if (passed) {
            const finalNodeId = FINAL_NODE_BY_MODULE[moduleId];
            if (finalNodeId) {
                const existingProgress = await prisma.userProgress.findUnique({
                    where: {
                        userId_moduleId_nodeId: {
                            userId: user.id,
                            moduleId,
                            nodeId: finalNodeId,
                        },
                    },
                });

                if (!existingProgress) {
                    await prisma.userProgress.create({
                        data: {
                            userId: user.id,
                            moduleId,
                            nodeId: finalNodeId,
                        },
                    });
                }
            }

            await prisma.user.update({
                where: { id: user.id },
                data: {
                    xp: { increment: 200 },
                    educoins: { increment: 100 }
                }
            });
        }

        const allQuizResults = await prisma.quizResult.findMany({
            where: { userId: user.id },
            orderBy: { completedAt: 'desc' },
        });
        const courseGrade = calculateCourseGrade(allQuizResults);

        return NextResponse.json({
            ...result,
            courseGrade,
        });
    } catch (error) {
        console.error('Failed to submit quiz', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
