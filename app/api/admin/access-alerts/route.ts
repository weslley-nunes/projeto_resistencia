import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import nodemailer from 'nodemailer';

export async function POST(request: Request) {
    const session = await getServerSession(authOptions);

    // @ts-ignore
    if (!session?.user?.email || session.user?.role !== 'ADMIN') {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    try {
        const { userIds, period, subject, message } = await request.json();

        if (!Array.isArray(userIds) || userIds.length === 0 || !subject || !message) {
            return NextResponse.json({ error: 'Selecione ao menos um cursista e preencha assunto e mensagem.' }, { status: 400 });
        }

        const host = process.env.SMTP_HOST;
        const port = Number(process.env.SMTP_PORT || 587);
        const user = process.env.SMTP_USER;
        const pass = process.env.SMTP_PASS;
        const from = process.env.SMTP_FROM || user;

        if (!host || !user || !pass) {
            return NextResponse.json({
                error: 'Servidor SMTP não configurado no arquivo .env (SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS).',
                smtpConfigured: false,
            }, { status: 400 });
        }

        const targets = await prisma.user.findMany({
            where: { id: { in: userIds } },
            select: { id: true, name: true, email: true }
        });

        const transporter = nodemailer.createTransport({
            host,
            port,
            secure: port === 465,
            auth: { user, pass },
        });

        let sentCount = 0;
        const failed: { email: string; reason: string }[] = [];

        for (const target of targets) {
            if (!target.email) continue;
            const personalizedBody = message.replace(/\{nome\}/gi, target.name || 'Cursista');
            try {
                await transporter.sendMail({
                    from,
                    to: target.email,
                    subject,
                    text: personalizedBody,
                    html: personalizedBody.replace(/\n/g, '<br/>'),
                });

                await prisma.user.update({
                    where: { id: target.id },
                    data: {
                        lastAlertSentAt: new Date(),
                        lastAlertPeriod: period || 'custom',
                    }
                });
                sentCount++;
            } catch (mailErr: any) {
                failed.push({ email: target.email, reason: mailErr?.message || 'Erro no envio' });
            }
        }

        return NextResponse.json({
            success: true,
            sentCount,
            failedCount: failed.length,
            failed,
        });
    } catch (error: any) {
        console.error('Error sending access alerts:', error);
        return NextResponse.json({ error: error.message || 'Erro interno ao enviar alertas.' }, { status: 500 });
    }
}
