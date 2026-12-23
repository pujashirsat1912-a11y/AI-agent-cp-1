const app = require('./app');
const { PORT } = require('./config');
const { load, save } = require('./models/db');
const seed = require('./models/seed');

async function start() {
  if (!await load()) {
    seed({ empty: process.argv.includes('--empty') });
    await save();
  }
  app.listen(PORT, () => console.log(`Open http://localhost:${PORT}`));
}

start().catch(e => {
  console.error('Cannot start:', e.message);
  process.exit(1);
});
