import { importFromFakeStore } from '../services/productService.js';

// POST /import - dispara rotina de importação da FakeStore
export const runImport = async (_req, res, next) => {
  try {
    await importFromFakeStore();
    res.json({ message: 'Produtos importados/atualizados com sucesso' });
  } catch (error) {
    next(error);
  }
};
