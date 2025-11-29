import axios from 'axios';
import { pool, withTransaction } from '../database/connection.js';

const FAKE_STORE_URL = 'https://fakestoreapi.com/products';
const INITIAL_STOCK = 25;

// Converte o modelo da FakeStore para o formato usado no banco local
const mapFakeStoreProduct = (p) => ({
  id: p.id,
  titulo: p.title,
  descricao: p.description,
  imagem: p.image,
  preco: p.price,
  categoria: p.category,
});

// Busca produtos na FakeStore API e insere/atualiza no MySQL
export const importFromFakeStore = async () => {
  const { data } = await axios.get(FAKE_STORE_URL);
  const products = Array.isArray(data) ? data : [];

  const connection = await pool.getConnection();
  try {
    for (const product of products.map(mapFakeStoreProduct)) {
      await connection.query(
        `INSERT INTO produtos (id, titulo, descricao, imagem, preco, categoria, estoque)
         VALUES (:id, :titulo, :descricao, :imagem, :preco, :categoria, :estoque)
         ON DUPLICATE KEY UPDATE
           titulo = VALUES(titulo),
           descricao = VALUES(descricao),
           imagem = VALUES(imagem),
           preco = VALUES(preco),
           categoria = VALUES(categoria),
           estoque = GREATEST(estoque, VALUES(estoque))`,
        { ...product, estoque: INITIAL_STOCK }
      );
    }
  } finally {
    connection.release();
  }
};

export const seedIfEmpty = async () => {
  const [rows] = await pool.query('SELECT COUNT(*) as total FROM produtos');
  if (rows[0]?.total === 0) {
    await importFromFakeStore();
  }
};

// Lista produtos com filtros de categoria e busca
export const getProducts = async ({ category, search }) => {
  let query = 'SELECT * FROM produtos WHERE 1=1';
  const params = {};

  if (category) {
    query += ' AND categoria = :category';
    params.category = category;
  }

  if (search) {
    query += ' AND (LOWER(titulo) LIKE :search OR LOWER(descricao) LIKE :search)';
    params.search = `%${search.toLowerCase()}%`;
  }

  query += ' ORDER BY titulo ASC';

  const [rows] = await pool.query(query, params);
  return rows;
};

// Retorna detalhes de um produto pelo id
export const getProductById = async (id) => {
  const [rows] = await pool.query('SELECT * FROM produtos WHERE id = :id', { id });
  return rows[0];
};

// Valida se há estoque suficiente para a quantidade solicitada
export const validateStock = async (productId, quantity) => {
  const [rows] = await pool.query('SELECT estoque, titulo FROM produtos WHERE id = :id', { id: productId });
  const product = rows[0];
  if (!product) {
    const error = new Error('Produto não encontrado');
    error.status = 404;
    throw error;
  }

  if (product.estoque < quantity) {
    const error = new Error(`Estoque insuficiente para ${product.titulo}`);
    error.status = 400;
    throw error;
  }

  return { ok: true, product };
};

// Valida e debita estoque em transação (usada no fluxo de pedido)
export const reserveStock = async (items) => {
  return withTransaction(async (connection) => {
    // Validate and decrease stock atomically
    for (const item of items) {
      const [rows] = await connection.query(
        'SELECT estoque, titulo FROM produtos WHERE id = :id FOR UPDATE',
        { id: item.id }
      );
      const product = rows[0];
      if (!product) {
        const error = new Error('Produto não encontrado');
        error.status = 404;
        throw error;
      }
      if (product.estoque < item.quantidade) {
        const error = new Error(`Estoque insuficiente para ${product.titulo}`);
        error.status = 400;
        throw error;
      }
      await connection.query(
        'UPDATE produtos SET estoque = estoque - :qtd WHERE id = :id',
        { qtd: item.quantidade, id: item.id }
      );
    }
    return true;
  });
};
