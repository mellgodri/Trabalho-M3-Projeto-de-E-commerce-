const API_BASE = window.API_BASE_URL || 'http://localhost:4000/api';

const handleResponse = async (response) => {
  if (!response.ok) {
    const payload = await response.json().catch(() => ({}));
    const message = payload.message || 'Erro ao comunicar com o servidor';
    throw new Error(message);
  }
  return response.json();
};

// Lista produtos com filtros
export const fetchProducts = async ({ category = '', search = '' } = {}) => {
  const params = new URLSearchParams();
  if (category) params.append('category', category);
  if (search) params.append('search', search);
  const url = `${API_BASE}/products?${params.toString()}`;
  const res = await fetch(url);
  return handleResponse(res);
};

// Detalhe de produto
export const fetchProduct = async (id) => {
  const res = await fetch(`${API_BASE}/products/${id}`);
  return handleResponse(res);
};

// Valida estoque antes de adicionar ao carrinho
export const validateCartItem = async (productId, quantity) => {
  const res = await fetch(`${API_BASE}/products/validate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ productId, quantity }),
  });
  return handleResponse(res);
};

// Cria pedido com itens
export const createOrder = async ({ nome, email, items }) => {
  const res = await fetch(`${API_BASE}/orders`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ nome, email, items }),
  });
  return handleResponse(res);
};

// Lista pedidos filtrando por e-mail
export const fetchOrders = async (email) => {
  const params = new URLSearchParams({ email });
  const res = await fetch(`${API_BASE}/orders?${params.toString()}`);
  return handleResponse(res);
};

// Dispara importação da FakeStore
export const triggerImport = async () => {
  const res = await fetch(`${API_BASE}/import`, { method: 'POST' });
  return handleResponse(res);
};
