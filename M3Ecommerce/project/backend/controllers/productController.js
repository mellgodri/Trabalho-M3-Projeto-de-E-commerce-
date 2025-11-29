import { getProducts, getProductById, validateStock } from '../services/productService.js';

// GET /products - lista com filtros
export const listProducts = async (req, res, next) => {
  try {
    const { category, search } = req.query;
    const products = await getProducts({ category, search });
    res.json(products);
  } catch (error) {
    next(error);
  }
};

// GET /products/:id - detalhes
export const getDetails = async (req, res, next) => {
  try {
    const product = await getProductById(Number(req.params.id));
    if (!product) return res.status(404).json({ message: 'Produto não encontrado' });
    res.json(product);
  } catch (error) {
    next(error);
  }
};

// POST /products/validate - valida estoque antes de adicionar ao carrinho
export const checkStock = async (req, res, next) => {
  try {
    const { productId, quantity } = req.body;
    const qtd = Number(quantity || 0);
    await validateStock(Number(productId), qtd);
    res.json({ ok: true });
  } catch (error) {
    next(error);
  }
};
