// Formata número para moeda BRL
export const formatPrice = (value) => {
  const number = Number(value || 0);
  return number.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
};

const CART_KEY = 'm3-cart';

// Lê carrinho salvo em localStorage
export const getCart = () => {
  const saved = localStorage.getItem(CART_KEY);
  return saved ? JSON.parse(saved) : [];
};

// Persiste carrinho e atualiza badge
export const saveCart = (items) => {
  localStorage.setItem(CART_KEY, JSON.stringify(items));
  updateCartBadge();
};

// Adiciona um item ao carrinho
export const addToCart = (product, quantidade = 1) => {
  const cart = getCart();
  const existing = cart.find((c) => c.id === product.id);
  if (existing) {
    existing.quantidade += quantidade;
  } else {
    cart.push({ ...product, quantidade });
  }
  saveCart(cart);
};

// Remove item pelo id
export const removeFromCart = (id) => {
  const cart = getCart().filter((item) => item.id !== id);
  saveCart(cart);
};

// Atualiza quantidade de um item
export const updateQuantity = (id, quantidade) => {
  const cart = getCart().map((item) =>
    item.id === id ? { ...item, quantidade } : item
  );
  saveCart(cart);
};

// Limpa o carrinho
export const clearCart = () => {
  localStorage.removeItem(CART_KEY);
  updateCartBadge();
};

// Soma total do carrinho
export const cartTotal = () => {
  return getCart().reduce((sum, item) => sum + item.preco * item.quantidade, 0);
};

// Atualiza contador na navbar
export const updateCartBadge = () => {
  const badge = document.querySelector('[data-cart-count]');
  if (!badge) return;
  const totalItems = getCart().reduce((sum, item) => sum + item.quantidade, 0);
  badge.textContent = totalItems;
};

// Injeta navbar compartilhada
export const mountNavbar = () => {
  const target = document.querySelector('#navbar-placeholder');
  if (!target) return;
  target.innerHTML = `
    <nav class="navbar navbar-expand-lg navbar-light rounded-4 px-3 py-3">
      <div class="container">
        <a class="navbar-brand" href="index.html">KawaiiShop</a>
        <button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navMenu">
          <span class="navbar-toggler-icon"></span>
        </button>
        <div class="collapse navbar-collapse" id="navMenu">
          <ul class="navbar-nav me-auto mb-2 mb-lg-0">
            <li class="nav-item"><a class="nav-link" href="index.html">Catálogo</a></li>
            <li class="nav-item"><a class="nav-link" href="carrinho.html">Carrinho</a></li>
            <li class="nav-item"><a class="nav-link" href="minhas-compras.html">Minhas compras</a></li>
          </ul>
          <div class="d-flex align-items-center gap-3">
            <a href="carrinho.html" class="btn btn-rosa d-flex align-items-center gap-2">
              <span class="bi bi-bag"></span>
              <span>Carrinho</span>
              <span class="badge rounded-pill" data-cart-count>0</span>
            </a>
          </div>
        </div>
      </div>
    </nav>`;
};

// Init helpers for every page
// Inicializa layout em todas as páginas
export const initLayout = () => {
  mountNavbar();
  updateCartBadge();
};
