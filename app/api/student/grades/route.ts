import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { calculateCourseGrade, RECOVERY_CLASS_ID } from '@/lib/grades';
import { AULAS_CRONOGRAMA } from '@/lib/activitiesData';

export async function GET() {
    const session = await getServerSession(authOptions);

    if (!session || !session.user?.email) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    try {
        const user = await prisma.user.findUnique({
            where: { email: session.user.email },
            include: {
                quizResults: {
                    orderBy: { completedAt: 'desc' }
                },
                progress: true,
                activitySubmissions: {
                    orderBy: { createdAt: 'desc' }
                }
            }
        });

        if (!user) {
            return NextResponse.json({ error: 'User not found' }, { status: 404 });
        }

        const courseGrade = calculateCourseGrade(user.quizResults);

        const validClassIds = new Set(AULAS_CRONOGRAMA.map((a) => a.id));
        const submittedClassIds = Array.from(
            new Set(
                user.activitySubmissions
                    .filter((s) => s.classId && validClassIds.has(s.classId))
                    .map((s) => s.classId as string)
            )
        );

        const recoveryPracticeSubmission =
            user.activitySubmissions.find((s) => s.classId === RECOVERY_CLASS_ID) || null;

        return NextResponse.json({
            courseGrade,
            quizResults: user.quizResults,
            completedNodes: user.progress.map((p) => p.nodeId),
            practicalTotal: AULAS_CRONOGRAMA.length,
            practicalCompleted: submittedClassIds.length,
            submittedClassIds,
            recoveryPracticeSubmission
        });
    } catch (error) {
        console.error('Failed to fetch student grades:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
