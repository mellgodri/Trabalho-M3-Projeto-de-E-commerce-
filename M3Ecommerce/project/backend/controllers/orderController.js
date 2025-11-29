import { createOrder, listOrdersByEmail } from '../services/orderService.js';

// POST /orders - cria pedido
export const newOrder = async (req, res, next) => {
  try {
    const { nome, email, items } = req.body;
    const order = await createOrder({ nome, email, items });
    res.status(201).json({ message: 'Pedido criado com sucesso', order });
  } catch (error) {
    next(error);
  }
};

// GET /orders?email= - lista pedidos do cliente
export const listByEmail = async (req, res, next) => {
  try {
    const { email } = req.query;
    if (!email) return res.status(400).json({ message: 'E-mail é obrigatório' });
    const orders = await listOrdersByEmail(email);
    res.json(orders);
  } catch (error) {
    next(error);
  }
};
