import { Umzug, SequelizeStorage } from 'umzug';
import { sequelize } from './shared/db.js';

const umzug = new Umzug({
  migrations: { glob: 'src/migrations/*.js' },
  context: sequelize.getQueryInterface(),
  storage: new SequelizeStorage({ sequelize }),
  logger: console,
});

const direction = process.argv[2] || 'up';

async function run() {
  if (direction === 'up') {
    await umzug.up();
  } else if (direction === 'down') {
    await umzug.down();
  } else {
    // eslint-disable-next-line no-console
    console.error('Unknown migrate direction. Use up|down');
    process.exit(1);
  }
}

run().then(() => process.exit(0)).catch((e) => {
  // eslint-disable-next-line no-console
  console.error(e);
  process.exit(1);
});

