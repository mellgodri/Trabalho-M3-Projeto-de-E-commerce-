import { createOrder } from './api.js';
import {
  getCart,
  cartTotal,
  formatPrice,
  clearCart,
  initLayout,
  updateCartBadge,
} from './utils.js';

const summaryBody = document.getElementById('summary-body');
const totalArea = document.getElementById('summary-total');
const form = document.getElementById('checkout-form');
const statusArea = document.getElementById('status-area');

// Mensagens de status
const setStatus = (message) => {
  statusArea.innerHTML = message ? `<div class="alert alert-soft">${message}</div>` : '';
};

// Mostra resumo do carrinho
const renderSummary = () => {
  const cart = getCart();
  summaryBody.innerHTML = '';
  if (cart.length === 0) {
    summaryBody.innerHTML = '<tr><td colspan="4" class="text-center text-muted">Seu carrinho está vazio.</td></tr>';
  } else {
    cart.forEach((item) => {
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td><img src="${item.imagem}" class="img-thumb me-2"> ${item.titulo}</td>
        <td>${item.quantidade}</td>
        <td>${formatPrice(item.preco)}</td>
        <td>${formatPrice(item.preco * item.quantidade)}</td>`;
      summaryBody.appendChild(tr);
    });
  }
  totalArea.textContent = formatPrice(cartTotal());
};

// Inicializa página
const boot = () => {
  initLayout();
  renderSummary();

  form?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const cart = getCart();
    if (cart.length === 0) {
      setStatus('Adicione itens ao carrinho antes de finalizar.');
      return;
    }

    const nome = form.nome.value.trim();
    const email = form.email.value.trim();

    try {
      setStatus('Validando e finalizando compra...');
      const payload = {
        nome,
        email,
        items: cart.map((c) => ({ id: c.id, quantidade: c.quantidade })),
      };
      await createOrder(payload);
      clearCart();
      updateCartBadge();
      renderSummary();
      setStatus('Pedido criado com sucesso! Um e-mail fofinho está a caminho.');
      form.reset();
    } catch (error) {
      setStatus(error.message || 'Não foi possível finalizar');
    }
  });
};

document.addEventListener('DOMContentLoaded', boot);
