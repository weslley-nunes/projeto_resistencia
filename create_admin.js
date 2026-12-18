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
            role: 'ADMIN', // Ensure they are admin
            status: 'APPROVED'
        },
        create: {
            username: username,
            password: hashedPassword,
            role: 'ADMIN',
            status: 'APPROVED',
            name: 'Administrador',
            email: 'admin@sistema.local'
        }
    });

    console.log('Admin user created/updated:', user);

    // Garantir que a conta em nome de Leandro tenha acesso apenas como cursista (STUDENT / APPROVED) com login e senha
    const leandroUsername = 'leandro';
    const leandroPasswordRaw = 'Resistencia@2026';
    const leandroHashedPassword = await bcrypt.hash(leandroPasswordRaw, 10);

    const existingLeandro = await prisma.user.findFirst({
        where: {
            OR: [
                { email: 'leandroferreiracosta83@gmail.com' },
                { username: leandroUsername },
                { name: { contains: 'Leandro' } },
                { name: { contains: 'leandro' } },
                { email: { contains: 'leandro' } }
            ]
        }
    });

    if (existingLeandro) {
        await prisma.user.update({
            where: { id: existingLeandro.id },
            data: {
                username: leandroUsername,
                password: leandroHashedPassword,
                role: 'STUDENT',
                status: 'APPROVED'
            }
        });
        console.log('Updated Leandro trainee account with credentials:', existingLeandro.email || leandroUsername);
    } else {
        await prisma.user.create({
            data: {
                name: 'Leandro Ferreira Costa',
                email: 'leandroferreiracosta83@gmail.com',
                username: leandroUsername,
                password: leandroHashedPassword,
                role: 'STUDENT',
                status: 'APPROVED'
            }
        });
        console.log('Created Leandro trainee account: leandroferreiracosta83@gmail.com');
    }
}

main()
    .catch(e => console.error(e))
    .finally(async () => {
        await prisma.$disconnect();
    });
