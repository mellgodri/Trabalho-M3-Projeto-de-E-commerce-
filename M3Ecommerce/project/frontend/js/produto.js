import { fetchProduct, validateCartItem } from './api.js';
import { addToCart, formatPrice, initLayout, updateCartBadge } from './utils.js';

const productContainer = document.getElementById('product-detail');
const statusArea = document.getElementById('status-area');
const params = new URLSearchParams(window.location.search);
const productId = params.get('id');

// Mensagens de status
const setStatus = (message) => {
  statusArea.innerHTML = message ? `<div class="alert alert-soft">${message}</div>` : '';
};

// Renderiza detalhes do produto
const renderProduct = (product) => {
  productContainer.innerHTML = `
    <div class="row align-items-center g-4">
      <div class="col-md-6 text-center">
        <div class="card-ghost">
          <img src="${product.imagem}" alt="${product.titulo}" class="img-fluid">
        </div>
      </div>
      <div class="col-md-6">
        <span class="badge badge-category text-capitalize">${product.categoria}</span>
        <h2 class="mt-2">${product.titulo}</h2>
        <p class="lead">${formatPrice(product.preco)}</p>
        <p class="text-muted">${product.descricao}</p>
        <p class="small text-muted">Estoque: ${product.estoque}</p>
        <div class="d-flex gap-3 mt-3">
          <button class="btn btn-rosa" id="btn-add"><i class="bi bi-bag-plus"></i> Adicionar ao carrinho</button>
          <a href="carrinho.html" class="btn btn-outline-secondary">Ver carrinho</a>
        </div>
      </div>
    </div>`;

  document.getElementById('btn-add').addEventListener('click', async () => {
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
      setStatus('Produto adicionado com sucesso!');
    } catch (error) {
      setStatus(error.message || 'Erro ao adicionar');
    }
  });
};

// Busca produto na API
const loadProduct = async () => {
  if (!productId) {
    setStatus('Produto não encontrado');
    return;
  }
  try {
    setStatus('Carregando produto...');
    const product = await fetchProduct(productId);
    renderProduct(product);
    setStatus('');
  } catch (error) {
    setStatus(error.message || 'Erro ao carregar produto');
  }
};

// Inicializa página
const boot = () => {
  initLayout();
  loadProduct();
};

document.addEventListener('DOMContentLoaded', boot);
