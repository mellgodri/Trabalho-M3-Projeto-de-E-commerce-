import { pool, withTransaction } from '../database/connection.js';

// Normaliza itens vindos do front-end para garantir números
const normalizeItems = (items) => {
  if (!Array.isArray(items) || items.length === 0) {
    const error = new Error('Itens do pedido são obrigatórios');
    error.status = 400;
    throw error;
  }
  return items.map((item) => ({
    id: Number(item.id),
    quantidade: Number(item.quantidade || item.qty || 0),
  }));
};

// Cria um pedido validando estoque e atualizando as tabelas relacionadas
export const createOrder = async ({ nome, email, items }) => {
  const normalized = normalizeItems(items).filter((i) => i.quantidade > 0);
  if (!nome || !email) {
    const error = new Error('Nome e e-mail são obrigatórios');
    error.status = 400;
    throw error;
  }

  return withTransaction(async (connection) => {
    // Ensure customer
    const [existing] = await connection.query(
      'SELECT id FROM clientes WHERE email = :email',
      { email }
    );
    let clienteId = existing[0]?.id;
    if (!clienteId) {
      const [result] = await connection.query(
        'INSERT INTO clientes (nome, email) VALUES (:nome, :email)',
        { nome, email }
      );
      clienteId = result.insertId;
    }

    let total = 0;
    const enrichedItems = [];

    for (const item of normalized) {
      const [rows] = await connection.query(
        'SELECT id, titulo, preco, estoque FROM produtos WHERE id = :id FOR UPDATE',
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
      total += product.preco * item.quantidade;
      enrichedItems.push({
        produto_id: product.id,
        quantidade: item.quantidade,
        preco_unitario: product.preco,
      });
    }

    const [orderResult] = await connection.query(
      'INSERT INTO pedidos (cliente_id, total) VALUES (:cliente, :total)',
      { cliente: clienteId, total }
    );
    const pedidoId = orderResult.insertId;

    for (const item of enrichedItems) {
      await connection.query(
        `INSERT INTO itens_pedido (pedido_id, produto_id, quantidade, preco_unitario)
         VALUES (:pedido, :produto, :qtd, :preco)`,
        {
          pedido: pedidoId,
          produto: item.produto_id,
          qtd: item.quantidade,
          preco: item.preco_unitario,
        }
      );
      await connection.query(
        'UPDATE produtos SET estoque = estoque - :qtd WHERE id = :id',
        { qtd: item.quantidade, id: item.produto_id }
      );
    }

    return { id: pedidoId, total, cliente: { id: clienteId, nome, email } };
  });
};

// Lista pedidos de um cliente filtrando pelo e-mail
export const listOrdersByEmail = async (email) => {
  const [orders] = await pool.query(
    `SELECT p.id, p.total, p.created_at
     FROM pedidos p
     JOIN clientes c ON p.cliente_id = c.id
     WHERE c.email = :email
     ORDER BY p.created_at DESC`,
    { email }
  );

  const orderIds = orders.map((o) => o.id);
  if (orderIds.length === 0) return [];

  const [items] = await pool.query(
    `SELECT ip.pedido_id, ip.quantidade, ip.preco_unitario, pr.titulo, pr.imagem
     FROM itens_pedido ip
     JOIN produtos pr ON pr.id = ip.produto_id
     WHERE ip.pedido_id IN (${orderIds.map(() => '?').join(',')})`,
    orderIds
  );

  return orders.map((order) => ({
    ...order,
    items: items
      .filter((i) => i.pedido_id === order.id)
      .map((i) => ({
        titulo: i.titulo,
        quantidade: i.quantidade,
        preco_unitario: i.preco_unitario,
        imagem: i.imagem,
      })),
  }));
};
