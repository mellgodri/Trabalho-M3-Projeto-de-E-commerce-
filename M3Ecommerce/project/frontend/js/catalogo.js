import { fetchProducts, validateCartItem } from './api.js';
import { addToCart, formatPrice, initLayout, updateCartBadge } from './utils.js';

const state = {
  products: [],
};

const categorySelect = document.getElementById('filter-category');
const searchInput = document.getElementById('search-input');
const resultsGrid = document.getElementById('products-grid');
const statusArea = document.getElementById('status-area');

// Monta grade de cards
const renderProducts = (products) => {
  resultsGrid.innerHTML = '';
  if (products.length === 0) {
    resultsGrid.innerHTML = '<p class="text-center text-muted">Nenhum produto encontrado.</p>';
    return;
  }

  products.forEach((product) => {
    const col = document.createElement('div');
    col.className = 'col-12 col-sm-6 col-lg-4 mb-4';
    col.innerHTML = `
      <div class="card card-product h-100">
        <img src="${product.imagem}" class="card-img-top" alt="${product.titulo}">
        <div class="card-body d-flex flex-column">
          <span class="badge badge-category mb-2 text-capitalize">${product.categoria}</span>
          <h5 class="card-title">${product.titulo}</h5>
          <p class="price mb-2">${formatPrice(product.preco)}</p>
          <p class="text-muted small flex-grow-1">${product.descricao.slice(0, 80)}...</p>
          <div class="d-flex justify-content-between align-items-center mt-2">
            <span class="text-muted small">Estoque: ${product.estoque}</span>
            <div class="d-flex gap-2">
              <a class="btn btn-light border" href="produto.html?id=${product.id}"><i class="bi bi-eye"></i></a>
              <button class="btn btn-rosa" data-add="${product.id}"><i class="bi bi-bag-plus"></i></button>
            </div>
          </div>
        </div>
      </div>`;
    resultsGrid.appendChild(col);
  });
};

// Popula select de categorias
const populateCategories = (products) => {
  const categories = [...new Set(products.map((p) => p.categoria))];
  categorySelect.innerHTML = '<option value="">Todas as categorias</option>';
  categories.forEach((cat) => {
    const option = document.createElement('option');
    option.value = cat;
    option.textContent = cat;
    categorySelect.appendChild(option);
  });
};

// Mensagem amigável na tela
const setStatus = (message, variant = 'info') => {
  statusArea.innerHTML = `<div class="alert alert-soft">${message}</div>`;
  if (!message) statusArea.innerHTML = '';
};

// Busca produtos no back-end
const loadProducts = async () => {
  try {
    setStatus('Carregando produtos fofinhos...');
    const products = await fetchProducts({
      category: categorySelect?.value,
      search: searchInput?.value,
    });
    state.products = products;
    renderProducts(products);
    populateCategories(products);
    setStatus('');
  } catch (error) {
    setStatus(error.message || 'Erro ao carregar produtos', 'danger');
  }
};

// Adiciona produto ao carrinho com validação de estoque
const handleAddToCart = async (id) => {
  const product = state.products.find((p) => p.id === Number(id));
  if (!product) return;
  try {
    await validateCartItem(product.id, 1);
    addToCart(
      {
        id: product.id,
        titulo: product.titulo,
        preco: product.preco,
        imagem: product.imagem,
      },
      1
    );
    updateCartBadge();
    setStatus('Item adicionado ao carrinho!');
  } catch (error) {
    setStatus(error.message || 'Não foi possível adicionar', 'danger');
  }
};

// Filtra produtos já carregados
const applyFilters = () => {
  const category = categorySelect.value;
  const search = searchInput.value.trim().toLowerCase();
  let filtered = [...state.products];
  if (category) filtered = filtered.filter((p) => p.categoria === category);
  if (search) filtered = filtered.filter((p) => p.titulo.toLowerCase().includes(search));
  renderProducts(filtered);
};

// Inicializa página
const boot = () => {
  initLayout();
  loadProducts();

  categorySelect?.addEventListener('change', applyFilters);
  searchInput?.addEventListener('input', applyFilters);

  resultsGrid?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-add]');
    if (btn) {
      handleAddToCart(btn.dataset.add);
    }
  });
};

document.addEventListener('DOMContentLoaded', boot);
