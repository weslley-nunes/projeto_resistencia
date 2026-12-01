import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET() {
    const session = await getServerSession(authOptions);

    // @ts-ignore
    if (!session?.user?.email || session.user?.role !== 'ADMIN') {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    try {
        const users = await prisma.user.findMany({
            where: {
                role: { not: 'ADMIN' },
                email: { not: 'admin@sistema.local' }
            },
            select: {
                id: true,
                name: true,
                email: true,
                city: true,
                sre: true,
                school: true,
                edition: true,
                status: true,
                lastAccessAt: true,
                accessCount: true,
                lastAlertSentAt: true,
                lastAlertPeriod: true,
                progress: {
                    select: { completedAt: true },
                    orderBy: { completedAt: 'desc' },
                },
                quizResults: {
                    select: { completedAt: true },
                    orderBy: { completedAt: 'desc' },
                    take: 1
                },
                activitySubmissions: {
                    select: { createdAt: true },
                    orderBy: { createdAt: 'desc' },
                    take: 1
                }
            },
            orderBy: { name: 'asc' }
        });

        const now = Date.now();
        const DAY_MS = 1000 * 60 * 60 * 24;

        const report = users.map((u) => {
            const candidates: Date[] = [];
            if (u.lastAccessAt) candidates.push(new Date(u.lastAccessAt));
            if (u.progress[0]?.completedAt) candidates.push(new Date(u.progress[0].completedAt));
            if (u.quizResults[0]?.completedAt) candidates.push(new Date(u.quizResults[0].completedAt));
            if (u.activitySubmissions[0]?.createdAt) candidates.push(new Date(u.activitySubmissions[0].createdAt));

            const effectiveLastAccessAt = candidates.length > 0
                ? new Date(Math.max(...candidates.map(d => d.getTime())))
                : null;

            const daysSinceAccess = effectiveLastAccessAt
                ? Math.max(0, Math.floor((now - effectiveLastAccessAt.getTime()) / DAY_MS))
                : null;

            let alertBucket: 'active' | '7d' | '15d' | '30d' | 'never' = 'never';
            if (daysSinceAccess === null) {
                alertBucket = 'never';
            } else if (daysSinceAccess >= 30) {
                alertBucket = '30d';
            } else if (daysSinceAccess >= 15) {
                alertBucket = '15d';
            } else if (daysSinceAccess >= 7) {
                alertBucket = '7d';
            } else {
                alertBucket = 'active';
            }

            return {
                id: u.id,
                name: u.name,
                email: u.email,
                city: u.city,
                sre: u.sre,
                school: u.school,
                edition: u.edition,
                status: u.status,
                lastAccessAt: effectiveLastAccessAt ? effectiveLastAccessAt.toISOString() : null,
                daysSinceAccess,
                accessCount: u.accessCount || (effectiveLastAccessAt ? 1 : 0),
                completedNodesCount: u.progress.length,
                lastAlertSentAt: u.lastAlertSentAt ? u.lastAlertSentAt.toISOString() : null,
                lastAlertPeriod: u.lastAlertPeriod,
                alertBucket,
            };
        });

        const smtpConfigured = Boolean(
            process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS
        );

        return NextResponse.json({
            report,
            smtpConfigured,
        });
    } catch (error) {
        console.error('Error generating access report:', error);
        return NextResponse.json({ error: 'Failed to generate access report' }, { status: 500 });
    }
}
