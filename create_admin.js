const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
    const username = 'admin';
    const passwordRaw = 'escort94';

    // Hash the password
    const hashedPassword = await bcrypt.hash(passwordRaw, 10);

    console.log(`Creating/Updating admin user: ${username}`);

    // Upsert user: create if not exists, update if exists
    const user = await prisma.user.upsert({
        where: { username: username },
        update: {
            password: hashedPassword,
            role: 'ADMIN' // Ensure they are admin
        },
        create: {
            username: username,
            password: hashedPassword,
            role: 'ADMIN',
            name: 'Administrador',
            // We will assume email is unique but optional, so let's provide a dummy one just in case unique constraint fails on nulls (some DBs do, though Prisma handles optional unique well usually)
            // Actually let's give it a dedicated email just to be safe and accessible if needed.
            email: 'admin@sistema.local'
        }
    });

    console.log('Admin user created/updated:', user);

    // Garantir que a conta em nome de Leandro tenha acesso apenas como cursista (STUDENT / APPROVED)
    const leandroUsers = await prisma.user.findMany({
        where: {
            OR: [
                { name: { contains: 'Leandro' } },
                { name: { contains: 'leandro' } },
                { email: { contains: 'leandro' } },
                { username: { contains: 'leandro' } }
            ]
        },
        select: { id: true, name: true, email: true }
    });

    if (leandroUsers.length > 0) {
        await prisma.user.updateMany({
            where: { id: { in: leandroUsers.map(u => u.id) } },
            data: { role: 'STUDENT', status: 'APPROVED' }
        });
        console.log('Updated Leandro account(s) to STUDENT (APPROVED):', leandroUsers.map(u => u.email || u.name));
    }
}

main()
    .catch(e => console.error(e))
    .finally(async () => {
        await prisma.$disconnect();
    });
