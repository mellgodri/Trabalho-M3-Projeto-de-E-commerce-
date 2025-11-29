import { fetchOrders } from './api.js';
import { formatPrice, initLayout } from './utils.js';

const form = document.getElementById('orders-form');
const results = document.getElementById('orders-results');
const statusArea = document.getElementById('status-area');

// Mensagens de status
const setStatus = (message) => {
  statusArea.innerHTML = message ? `<div class="alert alert-soft">${message}</div>` : '';
};

// Renderiza cards de pedidos
const renderOrders = (orders) => {
  results.innerHTML = '';
  if (orders.length === 0) {
    results.innerHTML = '<p class="text-muted">Nenhum pedido para este e-mail.</p>';
    return;
  }

  orders.forEach((order) => {
    const div = document.createElement('div');
    div.className = 'col-12 col-lg-6';
    div.innerHTML = `
      <div class="order-card h-100">
        <div class="d-flex justify-content-between">
          <div>
            <h5>Pedido #${order.id}</h5>
            <small class="text-muted">${new Date(order.created_at).toLocaleString('pt-BR')}</small>
          </div>
          <span class="fw-bold price">${formatPrice(order.total)}</span>
        </div>
        <div class="mt-3">
          ${order.items
            .map(
              (item) => `
              <div class="d-flex align-items-center gap-3 mb-2">
                <img src="${item.imagem}" class="img-thumb">
                <div>
                  <div class="fw-semibold">${item.titulo}</div>
                  <small class="text-muted">Qtd: ${item.quantidade} | ${formatPrice(item.preco_unitario)}</small>
                </div>
              </div>`
            )
            .join('')}
        </div>
      </div>`;
    results.appendChild(div);
  });
};

// Inicializa página
const boot = () => {
  initLayout();

  form?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = form.email.value.trim();
    if (!email) return;
    try {
      setStatus('Buscando suas comprinhas...');
      const orders = await fetchOrders(email);
      renderOrders(orders);
      setStatus('');
    } catch (error) {
      setStatus(error.message || 'Erro ao buscar compras');
    }
  });
};

document.addEventListener('DOMContentLoaded', boot);
