import { validateCartItem } from './api.js';
import {
  getCart,
  removeFromCart,
  updateQuantity,
  cartTotal,
  formatPrice,
  initLayout,
  updateCartBadge,
} from './utils.js';

const tableBody = document.querySelector('#cart-body');
const totalArea = document.querySelector('#cart-total');
const statusArea = document.querySelector('#status-area');

// Mensagens de status
const setStatus = (message) => {
  statusArea.innerHTML = message ? `<div class="alert alert-soft">${message}</div>` : '';
};

// Renderiza tabela do carrinho
const renderCart = () => {
  const cart = getCart();
  tableBody.innerHTML = '';
  if (cart.length === 0) {
    tableBody.innerHTML = '<tr><td colspan="5" class="text-center text-muted">Seu carrinho está vazio.</td></tr>';
    totalArea.textContent = formatPrice(0);
    return;
  }

  cart.forEach((item) => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td><img src="${item.imagem}" class="img-thumb me-2"> ${item.titulo}</td>
      <td>${formatPrice(item.preco)}</td>
      <td style="width:140px;"><input type="number" min="1" value="${item.quantidade}" data-qty="${item.id}" class="form-control input-soft"></td>
      <td>${formatPrice(item.preco * item.quantidade)}</td>
      <td><button class="btn btn-light border" data-remove="${item.id}"><i class="bi bi-x"></i></button></td>`;
    tableBody.appendChild(tr);
  });
  totalArea.textContent = formatPrice(cartTotal());
};

// Valida e altera quantidade
const handleQuantityChange = async (id, value) => {
  const qty = Number(value);
  if (qty <= 0) return;
  try {
    await validateCartItem(id, qty);
    updateQuantity(id, qty);
    renderCart();
    updateCartBadge();
  } catch (error) {
    setStatus(error.message || 'Estoque insuficiente');
  }
};

// Inicializa página
const boot = () => {
  initLayout();
  renderCart();

  tableBody.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-remove]');
    if (btn) {
      removeFromCart(Number(btn.dataset.remove));
      renderCart();
      updateCartBadge();
    }
  });

  tableBody.addEventListener('change', (e) => {
    const input = e.target.closest('[data-qty]');
    if (input) {
      handleQuantityChange(Number(input.dataset.qty), input.value);
    }
  });
};

document.addEventListener('DOMContentLoaded', boot);
