import { ensureDatabase } from '../database/init.js';
import { importFromFakeStore } from '../services/productService.js';

// Executa importação direta via script CLI
const run = async () => {
  try {
    await ensureDatabase();
    await importFromFakeStore();
    console.log('Importação concluída');
    process.exit(0);
  } catch (error) {
    console.error('Falha ao importar:', error.message);
    process.exit(1);
  }
};

run();
