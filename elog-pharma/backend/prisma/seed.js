import { PrismaClient } from '../src/generated/prisma';
import bcrypt from 'bcrypt';
const prisma = new PrismaClient();
async function main() {
    // Roles
    const roles = ['ADMIN', 'SUPERVISOR', 'OPERATOR', 'QA'];
    for (const r of roles) {
        await prisma.role.upsert({ where: { name: r }, update: {}, create: { name: r } });
    }
    // Admin user
    const adminEmail = 'admin@example.com';
    const adminPassword = await bcrypt.hash('admin123', 10);
    const adminRole = await prisma.role.findUniqueOrThrow({ where: { name: 'ADMIN' } });
    await prisma.user.upsert({
        where: { email: adminEmail },
        update: {},
        create: { email: adminEmail, fullName: 'Admin User', passwordHash: adminPassword, roleId: adminRole.id },
    });
    // Sample machines
    await prisma.machine.upsert({ where: { code: 'M-001' }, update: {}, create: { code: 'M-001', name: 'Mixer 1', location: 'Room A' } });
    await prisma.machine.upsert({ where: { code: 'M-002' }, update: {}, create: { code: 'M-002', name: 'Filler 2', location: 'Room B' } });
    console.log('Seed complete');
}
main().finally(async () => prisma.$disconnect());
//# sourceMappingURL=seed.js.map