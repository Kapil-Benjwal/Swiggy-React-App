import bcrypt from 'bcrypt';
import { sequelize, Models } from './shared/db.js';

async function seed() {
  await sequelize.authenticate();
  const passwordHash = await bcrypt.hash('admin123', 10);
  const [admin] = await Models.User.findOrCreate({
    where: { email: 'admin@example.com' },
    defaults: { fullName: 'Admin User', role: 'ADMIN', passwordHash },
  });

  await Models.Machine.findOrCreate({ where: { code: 'M-001' }, defaults: { name: 'Mixer 1', location: 'Room A' } });
  await Models.Machine.findOrCreate({ where: { code: 'M-002' }, defaults: { name: 'Mixer 2', location: 'Room B' } });

  // eslint-disable-next-line no-console
  console.log('Seed complete. Admin:', { email: admin.email, password: 'admin123' });
}

seed().then(() => process.exit(0)).catch((e) => {
  // eslint-disable-next-line no-console
  console.error(e);
  process.exit(1);
});

