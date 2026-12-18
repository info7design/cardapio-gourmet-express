// ================================================
// UTILITY FUNCTIONS (Must be first)
// ================================================

function saveToLocalStorage(key, data) {
    try {
        localStorage.setItem(key, JSON.stringify(data));
    } catch (e) {
        console.error('Error saving to localStorage:', e);
    }
}

function loadFromLocalStorage(key) {
    try {
        const data = localStorage.getItem(key);
        return data ? JSON.parse(data) : null;
    } catch (e) {
        console.error('Error loading from localStorage:', e);
        return null;
    }
}

// ================================================
// CONFIGURATION & DATA
// ================================================

const APP_ID = 'cardapio-gourmet-express';
const WHATSAPP_NUMBER = '5511972746345'; // Altere para o número desejado

const DEFAULT_CATEGORIES = [
    { id: 'burgers', name: 'Burgers Artesanais', icon: '🍔', visible: true },
    { id: 'sides', name: 'Acompanhamentos', icon: '🍟', visible: true },
    { id: 'drinks', name: 'Bebidas', icon: '🥤', visible: true },
    { id: 'desserts', name: 'Sobremesas', icon: '🍰', visible: true },
];

// Load categories from localStorage or use defaults
let CATEGORIES = loadFromLocalStorage('categories') || [...DEFAULT_CATEGORIES];

// Default products
const DEFAULT_PRODUCTS = [
    {
        id: 1,
        category: 'burgers',
        name: 'Double Bacon Cheese',
        description: 'Dois blends de 160g, muito bacon crocante e cheddar cremoso.',
        price: 42.00,
        image: 'https://images.unsplash.com/photo-1594212699903-ec8a3eca50f5?auto=format&fit=crop&q=80&w=400'
    },
    {
        id: 2,
        category: 'burgers',
        name: 'Classic Onion',
        description: 'Blend bovino, cebola caramelizada, queijo prato e maionese da casa.',
        price: 34.90,
        image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&q=80&w=400'
    },
    {
        id: 3,
        category: 'sides',
        name: 'Batata Rústica',
        description: 'Porção individual de batatas fritas com alecrim e páprica.',
        price: 18.00,
        image: 'https://images.unsplash.com/photo-1630384066252-19e1ed95536a?auto=format&fit=crop&q=80&w=400'
    },
    {
        id: 4,
        category: 'drinks',
        name: 'Soda Italiana Maçã Verde',
        description: 'Refrescante soda artesanal de maçã verde com gelo.',
        price: 14.00,
        image: 'https://images.unsplash.com/photo-1546173159-315724a31696?auto=format&fit=crop&q=80&w=400'
    },
    {
        id: 5,
        category: 'desserts',
        name: 'Brownie com Sorvete',
        description: 'Brownie de chocolate belga morno com sorvete de baunilha.',
        price: 22.00,
        image: 'https://images.unsplash.com/photo-1624353339560-b42ed99945b3?auto=format&fit=crop&q=80&w=400'
    },
];

// Default hours (Segunda a Domingo)
const DEFAULT_HOURS = [
    { day: 'Segunda', open: '18:00', close: '23:00', closed: false },
    { day: 'Terça', open: '18:00', close: '23:00', closed: false },
    { day: 'Quarta', open: '18:00', close: '23:00', closed: false },
    { day: 'Quinta', open: '18:00', close: '23:00', closed: false },
    { day: 'Sexta', open: '18:00', close: '00:00', closed: false },
    { day: 'Sábado', open: '12:00', close: '00:00', closed: false },
    { day: 'Domingo', open: '12:00', close: '23:00', closed: false },
];

// Load products from localStorage or use defaults
let PRODUCTS = loadFromLocalStorage('products') || [...DEFAULT_PRODUCTS];

// ================================================
// STATE MANAGEMENT
// ================================================

let state = {
    currentView: 'menu',
    activeCategory: 'burgers',
    cart: [],
    orders: [],
    isLoading: false,
    notificationsEnabled: loadFromLocalStorage('notificationsEnabled') !== false // Default true
};

// ================================================
// MORE UTILITY FUNCTIONS
// ================================================

function formatPrice(price) {
    return price.toFixed(2).replace('.', ',');
}

function getStatusLabel(status) {
    const labels = {
        pending: 'Pendente',
        preparing: 'Preparando',
        ready: 'Pronto',
        delivered: 'Entregue'
    };
    return labels[status] || status;
}

function getStatusClass(status) {
    const classes = {
        pending: 'pending',
        preparing: 'preparing',
        ready: 'ready',
        delivered: 'delivered'
    };
    return classes[status] || '';
}

// ================================================
// VIEW SWITCHING
// ================================================

function switchView(viewName) {
    state.currentView = viewName;
    const views = document.querySelectorAll('.view');
    views.forEach(view => {
        view.classList.remove('active');
    });

    const targetView = document.getElementById(`${viewName}View`);
    if (targetView) {
        targetView.classList.add('active');
    }

    if (viewName === 'admin') {
        renderAdminDashboard();
    } else if (viewName === 'config') {
        renderConfigView();
    }
}

// ================================================
// CATEGORY MANAGEMENT
// ================================================

function setActiveCategory(categoryId, scroll = true) {
    state.activeCategory = categoryId;

    document.querySelectorAll('.category-btn').forEach(btn => {
        const isActive = btn.dataset.category === categoryId;
        btn.classList.toggle('active', isActive);
        if (isActive && !scroll) {
            // Keep the active pill visible inside the horizontal nav
            btn.scrollIntoView({ block: 'nearest', inline: 'center' });
        }
    });

    if (scroll) {
        const section = document.getElementById(`cat-${categoryId}`);
        if (section) {
            const header = document.querySelector('.header');
            const nav = document.getElementById('categoriesNav');
            const offset = (header?.offsetHeight || 0) + (nav?.offsetHeight || 0) + 8;
            const top = section.getBoundingClientRect().top + window.scrollY - offset;
            scrollingToCategory = true;
            window.scrollTo({ top, behavior: 'smooth' });
            clearTimeout(scrollLockTimer);
            scrollLockTimer = setTimeout(() => { scrollingToCategory = false; }, 700);
        }
    }
}

// Highlight the category whose section is currently on screen
let scrollingToCategory = false;
let scrollLockTimer = null;

function updateActiveCategoryOnScroll() {
    if (scrollingToCategory || state.currentView !== 'menu') return;
    const sections = document.querySelectorAll('.menu-section');
    if (!sections.length) return;

    const header = document.querySelector('.header');
    const nav = document.getElementById('categoriesNav');
    const line = (header?.offsetHeight || 0) + (nav?.offsetHeight || 0) + 24;

    let current = sections[0].dataset.category;
    sections.forEach(sec => {
        if (sec.getBoundingClientRect().top <= line) current = sec.dataset.category;
    });
    if (current !== state.activeCategory) setActiveCategory(current, false);
}

window.addEventListener('scroll', updateActiveCategoryOnScroll, { passive: true });

// ================================================
// BUSINESS INFO RENDERING
// ================================================

function renderBusinessInfo() {
    const businessInfoContainer = document.getElementById('businessInfo');
    if (!businessInfoContainer) return;

    businessInfoContainer.innerHTML = `
        <div class="help-section">
            <a href="https://wa.me/${WHATSAPP_NUMBER}?text=Olá! Preciso de ajuda." target="_blank" class="help-button">
                <div class="help-icon">
                    <svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/>
                    </svg>
                </div>
                <div class="help-content">
                    <span class="help-title">Precisa de Ajuda?</span>
                    <span class="help-subtitle">Fale conosco no WhatsApp</span>
                </div>
                <svg class="help-arrow" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <polyline points="9 18 15 12 9 6"/>
                </svg>
            </a>
        </div>
    `;
}

// ================================================
// HERO STATUS (open/closed, hours, delivery)
// ================================================

function timeToMinutes(t) {
    const [h, m] = (t || '0:0').split(':').map(Number);
    return h * 60 + (m || 0);
}

// Returns { open, text } based on today's schedule (supports closing after midnight)
function getOpenStatus(now = new Date()) {
    const hours = loadFromLocalStorage('hours') || DEFAULT_HOURS;
    const idx = (now.getDay() + 6) % 7; // Monday = 0
    const today = hours[idx];
    const yesterday = hours[(idx + 6) % 7];
    const nowMin = now.getHours() * 60 + now.getMinutes();

    const range = d => {
        const o = timeToMinutes(d.open);
        let c = timeToMinutes(d.close);
        if (c <= o) c += 1440; // closes after midnight
        return [o, c];
    };

    // Still open from yesterday's late shift?
    if (yesterday && !yesterday.closed) {
        const [o, c] = range(yesterday);
        if (c > 1440 && nowMin < c - 1440) {
            return { open: true, text: `Fecha às ${yesterday.close}` };
        }
    }
    if (today && !today.closed) {
        const [o, c] = range(today);
        if (nowMin >= o && nowMin < c) return { open: true, text: `Fecha às ${today.close}` };
        if (nowMin < o) return { open: false, text: `Abre hoje às ${today.open}` };
    }
    for (let i = 1; i <= 7; i++) {
        const d = hours[(idx + i) % 7];
        if (d && !d.closed) {
            return { open: false, text: i === 1 ? `Abre amanhã às ${d.open}` : `Abre ${d.day} às ${d.open}` };
        }
    }
    return { open: false, text: 'Fechado' };
}

function renderHero() {
    const chips = document.getElementById('heroChips');
    if (!chips) return;

    const status = getOpenStatus();
    const info = loadFromLocalStorage('deliveryInfo') || {};
    const clock = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>';
    const bike = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><rect x="1" y="3" width="15" height="13"/><polygon points="16 8 20 8 23 11 23 16 16 16 16 8"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/></svg>';

    chips.innerHTML = `
        <span class="hero-chip hero-status ${status.open ? 'is-open' : 'is-closed'}">
            <span class="status-dot"></span>${status.open ? 'Aberto' : 'Fechado'} · ${status.text}
        </span>
        ${info.time ? `<span class="hero-chip">${clock}${info.time}</span>` : ''}
        ${info.fee ? `<span class="hero-chip">${bike}${info.fee}</span>` : ''}
    `;
}

// ================================================
// PRODUCT RENDERING
// ================================================

function renderProductCard(product) {
    return `
        <div class="product-card">
            <div class="product-image-wrapper">
                <img src="${product.image}"
                     alt="${product.name}"
                     class="product-image"
                     loading="lazy"
                     onerror="this.src='https://via.placeholder.com/300'">
            </div>
            <div class="product-info">
                <h3 class="product-name">${product.name}</h3>
                <p class="product-description">${product.description}</p>
                <div class="product-footer">
                    <span class="product-price">R$ ${formatPrice(product.price)}</span>
                    <button class="btn-add-cart" onclick="addToCart(${product.id})" aria-label="Adicionar ${product.name} ao carrinho">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                            <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
                        </svg>
                    </button>
                </div>
            </div>
        </div>
    `;
}

function renderProducts() {
    const container = document.getElementById('productsGrid');
    if (!container) return;

    const visibleCategories = CATEGORIES.filter(cat => cat.visible !== false);

    const sections = visibleCategories.map(category => {
        const items = PRODUCTS.filter(p => p.category === category.id);
        if (items.length === 0) return '';
        return `
            <section class="menu-section" id="cat-${category.id}" data-category="${category.id}">
                <h2 class="menu-section-title">
                    <span class="menu-section-icon">${category.icon}</span>${category.name}
                </h2>
                <div class="products-grid">
                    ${items.map(renderProductCard).join('')}
                </div>
            </section>
        `;
    }).join('');

    container.innerHTML = sections || `
        <div style="text-align: center; padding: 3rem; color: var(--color-gray-400);">
            <p>Nenhum produto cadastrado ainda.</p>
        </div>
    `;
}

// ================================================
// CART MANAGEMENT
// ================================================

function addToCart(productId) {
    const product = PRODUCTS.find(p => p.id === productId);
    if (!product) return;

    const existingItem = state.cart.find(item => item.id === productId);

    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        state.cart.push({ ...product, quantity: 1 });
    }

    updateCartUI();
    saveToLocalStorage('cart', state.cart);
}

function removeFromCart(productId) {
    state.cart = state.cart.filter(item => item.id !== productId);
    updateCartUI();
    renderCartItems();
    saveToLocalStorage('cart', state.cart);
}

function updateQuantity(productId, delta) {
    const item = state.cart.find(item => item.id === productId);
    if (!item) return;

    item.quantity = Math.max(1, item.quantity + delta);
    updateCartUI();
    renderCartItems();
    saveToLocalStorage('cart', state.cart);
}

function updateCartUI() {
    const floatingCart = document.getElementById('floatingCart');
    const cartBadge = document.getElementById('cartBadge');
    const cartTotal = document.getElementById('cartTotal');

    const totalItems = state.cart.reduce((sum, item) => sum + item.quantity, 0);
    const totalPrice = state.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

    if (totalItems > 0) {
        floatingCart.classList.remove('hidden');
        cartBadge.textContent = totalItems;
        cartTotal.textContent = `R$ ${formatPrice(totalPrice)}`;
    } else {
        floatingCart.classList.add('hidden');
    }
}

function renderCartItems() {
    const cartItemsContainer = document.getElementById('cartItems');
    if (!cartItemsContainer) return;

    if (state.cart.length === 0) {
        cartItemsContainer.innerHTML = '<p style="text-align: center; color: var(--color-gray-400); padding: 2rem;">Seu carrinho está vazio</p>';
        return;
    }

    cartItemsContainer.innerHTML = state.cart.map(item => `
        <div class="cart-item">
            <div class="cart-item-info">
                <h4 class="cart-item-name">${item.name}</h4>
                <p class="cart-item-price">R$ ${formatPrice(item.price * item.quantity)}</p>
            </div>
            <div class="cart-item-controls">
                <button class="btn-quantity" onclick="updateQuantity(${item.id}, -1)">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <line x1="5" y1="12" x2="19" y2="12"/>
                    </svg>
                </button>
                <span class="cart-item-quantity">${item.quantity}</span>
                <button class="btn-quantity" onclick="updateQuantity(${item.id}, 1)">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
                    </svg>
                </button>
            </div>
            <button class="btn-remove" onclick="removeFromCart(${item.id})">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
                </svg>
            </button>
        </div>
    `).join('');
}

function openCart() {
    const cartModal = document.getElementById('cartModal');
    cartModal.classList.add('active');
    renderCartItems();
    document.body.style.overflow = 'hidden';
}

function closeCart() {
    const cartModal = document.getElementById('cartModal');
    cartModal.classList.remove('active');
    document.body.style.overflow = '';
}

// ================================================
// CHECKOUT
// ================================================

function handleCheckout() {
    const customerName = document.getElementById('customerName').value.trim();
    const customerPhone = document.getElementById('customerPhone').value.trim();
    const customerAddress = document.getElementById('customerAddress').value.trim();

    if (!customerName || !customerPhone || !customerAddress) {
        alert('Por favor, preencha todos os campos.');
        return;
    }

    if (state.cart.length === 0) {
        alert('Seu carrinho está vazio.');
        return;
    }

    const checkoutBtn = document.getElementById('checkoutBtn');
    checkoutBtn.disabled = true;
    checkoutBtn.textContent = 'Processando...';

    // Create order
    const order = {
        id: Date.now().toString(),
        customerName,
        customerPhone,
        customerAddress,
        items: [...state.cart],
        total: state.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0),
        status: 'pending',
        createdAt: new Date().toISOString()
    };

    // Save order to localStorage
    const orders = loadFromLocalStorage('orders') || [];
    orders.unshift(order);
    saveToLocalStorage('orders', orders);
    state.orders = orders;

    // Prepare WhatsApp message
    const itemsList = state.cart
        .map(item => `• ${item.quantity}x ${item.name} (R$ ${formatPrice(item.price * item.quantity)})`)
        .join('%0A');

    const message = `*NOVO PEDIDO - Gourmet Express*%0A%0A` +
        `*Cliente:* ${customerName}%0A` +
        `*Endereço:* ${customerAddress}%0A%0A` +
        `*Itens:*%0A${itemsList}%0A%0A` +
        `*Total: R$ ${formatPrice(order.total)}*%0A%0A` +
        `_Aguardando confirmação._`;

    const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${message}`;

    // Reset cart
    state.cart = [];
    saveToLocalStorage('cart', state.cart);
    document.getElementById('customerName').value = '';
    document.getElementById('customerPhone').value = '';
    document.getElementById('customerAddress').value = '';
    closeCart();
    updateCartUI();

    // Redirect to WhatsApp
    window.open(whatsappUrl, '_blank');

    // Reset button
    setTimeout(() => {
        checkoutBtn.disabled = false;
        checkoutBtn.innerHTML = `
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/>
            </svg>
            Enviar Pedido para WhatsApp
        `;
    }, 2000);
}

// ================================================
// ADMIN DASHBOARD
// ================================================

let currentFilter = 'all';
let currentSearchTerm = '';

function renderAdminDashboard() {
    state.orders = loadFromLocalStorage('orders') || [];

    // Calculate metrics
    const today = new Date().toLocaleDateString();
    const todayOrders = state.orders.filter(o => {
        const orderDate = new Date(o.createdAt).toLocaleDateString();
        return orderDate === today;
    });

    const todaySales = todayOrders.reduce((sum, o) => sum + o.total, 0);
    const deliveredCount = todayOrders.filter(o => o.status === 'delivered').length;
    const inProgressCount = todayOrders.filter(o => ['pending', 'preparing', 'ready'].includes(o.status)).length;

    // Update metrics
    document.getElementById('todaySales').textContent = `R$ ${formatPrice(todaySales)}`;
    document.getElementById('deliveredCount').textContent = deliveredCount;
    document.getElementById('inProgressCount').textContent = inProgressCount;
    document.getElementById('totalOrdersCount').textContent = todayOrders.length;

    // Render active orders and history
    renderActiveOrders();
    renderOrdersHistory();
}

function renderActiveOrders() {
    const activeOrdersList = document.getElementById('activeOrdersList');
    if (!activeOrdersList) return;

    // Get only active orders (not delivered)
    const activeOrders = state.orders.filter(o => o.status !== 'delivered');

    if (activeOrders.length === 0) {
        activeOrdersList.innerHTML = `
            <div class="empty-orders">
                <div class="empty-icon">
                    <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M6 13.87A4 4 0 0 1 7.41 6a5.11 5.11 0 0 1 1.05-1.54 5 5 0 0 1 7.08 0A5.11 5.11 0 0 1 16.59 6 4 4 0 0 1 18 13.87V21H6z"/>
                        <line x1="6" y1="17" x2="18" y2="17"/>
                    </svg>
                </div>
                <p>Nenhum pedido em andamento.</p>
            </div>
        `;
        return;
    }

    activeOrdersList.innerHTML = activeOrders.map(order => renderOrderCard(order, true)).join('');
}

function renderOrdersHistory() {
    const ordersList = document.getElementById('ordersList');
    if (!ordersList) return;

    // Get only delivered orders
    let historyOrders = state.orders.filter(o => o.status === 'delivered');

    // Apply search filter
    if (currentSearchTerm) {
        const searchLower = currentSearchTerm.toLowerCase();
        historyOrders = historyOrders.filter(o => 
            o.customerName.toLowerCase().includes(searchLower) ||
            o.id.includes(searchLower) ||
            o.customerAddress.toLowerCase().includes(searchLower)
        );
    }

    if (historyOrders.length === 0) {
        ordersList.innerHTML = `
            <div class="empty-orders">
                <div class="empty-icon">
                    <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M6 13.87A4 4 0 0 1 7.41 6a5.11 5.11 0 0 1 1.05-1.54 5 5 0 0 1 7.08 0A5.11 5.11 0 0 1 16.59 6 4 4 0 0 1 18 13.87V21H6z"/>
                        <line x1="6" y1="17" x2="18" y2="17"/>
                    </svg>
                </div>
                <p>Nenhum pedido no histórico.</p>
            </div>
        `;
        return;
    }

    ordersList.innerHTML = historyOrders.map(order => renderOrderCard(order, false)).join('');
}

function renderOrderCard(order, showActions) {
    const actionButton = showActions ? getOrderActionButton(order) : '';
    const orderDate = new Date(order.createdAt).toLocaleString('pt-BR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
    
    return `
        <div class="order-card" data-order-id="${order.id}">
            <div class="order-header">
                <div class="order-header-left">
                    <p class="order-id">Pedido #${order.id.slice(-6)}</p>
                    <h4 class="order-customer">${order.customerName}</h4>
                    <p class="order-date">${orderDate}</p>
                </div>
                <span class="status-badge ${getStatusClass(order.status)}">
                    ${getStatusLabel(order.status)}
                </span>
            </div>
            <div class="order-body">
                <div class="order-items">
                    ${order.items.map(item => `
                        <div class="order-item-tag">
                            <span class="order-item-quantity">${item.quantity}x</span>
                            <span class="order-item-name">${item.name}</span>
                        </div>
                    `).join('')}
                </div>
                <div class="order-info-row">
                    <div class="order-address">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
                            <circle cx="12" cy="10" r="3"/>
                        </svg>
                        <span>${order.customerAddress}</span>
                    </div>
                    <div class="order-total">
                        <span class="order-total-label">Total:</span>
                        <span class="order-total-value">R$ ${formatPrice(order.total)}</span>
                    </div>
                </div>
                ${actionButton ? `
                    <div class="order-actions">
                        ${actionButton}
                    </div>
                ` : ''}
            </div>
        </div>
    `;
}

function renderOrders() {
    // Maintain compatibility - now calls both renders
    renderActiveOrders();
    renderOrdersHistory();
}

function filterOrdersByStatus(status) {
    currentFilter = status;
    
    // Update button states
    const filterButtons = document.querySelectorAll('.filter-btn');
    filterButtons.forEach(btn => {
        if (btn.dataset.filter === status) {
            btn.classList.add('active');
        } else {
            btn.classList.remove('active');
        }
    });

    renderOrdersHistory();
}

function filterOrders() {
    const searchInput = document.getElementById('searchOrders');
    currentSearchTerm = searchInput.value;
    renderOrdersHistory();
}

function getOrderActionButton(order) {
    const actions = {
        pending: {
            label: 'Iniciar Preparo',
            nextStatus: 'preparing',
            icon: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 13.87A4 4 0 0 1 7.41 6a5.11 5.11 0 0 1 1.05-1.54 5 5 0 0 1 7.08 0A5.11 5.11 0 0 1 16.59 6 4 4 0 0 1 18 13.87V21H6z"/><line x1="6" y1="17" x2="18" y2="17"/></svg>',
            className: 'preparing'
        },
        preparing: {
            label: 'Pronto para Entrega',
            nextStatus: 'ready',
            icon: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>',
            className: 'ready'
        },
        ready: {
            label: 'Confirmar Entrega',
            nextStatus: 'delivered',
            icon: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>',
            className: 'delivered'
        }
    };

    const action = actions[order.status];
    if (!action) return '';

    return `
        <button class="btn-order-action ${action.className}" onclick="updateOrderStatus('${order.id}', '${action.nextStatus}')">
            ${action.icon}
            ${action.label}
        </button>
    `;
}

function updateOrderStatus(orderId, newStatus) {
    const order = state.orders.find(o => o.id === orderId);
    if (!order) return;

    const oldStatus = order.status;
    order.status = newStatus;
    saveToLocalStorage('orders', state.orders);
    renderAdminDashboard();

    // Send WhatsApp notification to customer if enabled
    if (order.customerPhone && state.notificationsEnabled) {
        sendStatusUpdate(order, newStatus);
    }
}

function sendStatusUpdate(order, newStatus) {
    // Check if this specific notification is enabled
    const enabledNotifications = loadFromLocalStorage('notificationEnabled');
    if (enabledNotifications && !enabledNotifications[newStatus]) {
        console.log(`Notification for ${newStatus} is disabled`);
        return; // Don't send if this notification type is disabled
    }

    // Load custom messages or use defaults
    const savedMessages = loadFromLocalStorage('notificationMessages');
    const defaultMessages = {
        preparing: '🍳 Seu pedido está sendo preparado com carinho!',
        ready: '✅ Seu pedido está pronto e saindo para entrega!',
        delivered: '🎉 Pedido entregue! Obrigado pela preferência!'
    };

    const messages = savedMessages || defaultMessages;
    const statusMessage = messages[newStatus];
    if (!statusMessage) return;

    const customerPhone = order.customerPhone.replace(/\D/g, '');
    const phoneWithCountry = customerPhone.startsWith('55') ? customerPhone : '55' + customerPhone;

    const message = `*Gourmet Express*%0A%0A` +
        `Olá *${order.customerName}*!%0A%0A` +
        `${encodeURIComponent(statusMessage)}%0A%0A` +
        `*Pedido:* #${order.id.slice(-6)}%0A` +
        `*Total:* R$ ${formatPrice(order.total)}%0A%0A` +
        `_Atualização automática_`;

    const whatsappUrl = `https://wa.me/${phoneWithCountry}?text=${message}`;
    window.open(whatsappUrl, '_blank');
}

// ================================================
// SHARE MENU
// ================================================

function shareMenu() {
    const currentUrl = window.location.href;
    const menuUrl = currentUrl.split('#')[0]; // Remove any hash
    
    const message = `*Gourmet Express* 🍔%0A%0A` +
        `Confira nosso cardápio completo e faça seu pedido:%0A%0A` +
        `${encodeURIComponent(menuUrl)}%0A%0A` +
        `_Os melhores burgers artesanais da cidade!_`;

    // Try to use Web Share API if available
    if (navigator.share) {
        navigator.share({
            title: 'Gourmet Express - Cardápio',
            text: 'Confira nosso cardápio completo!',
            url: menuUrl
        }).catch(err => {
            // Fallback to WhatsApp if share fails
            window.open(`https://wa.me/?text=${message}`, '_blank');
        });
    } else {
        // Fallback to WhatsApp
        window.open(`https://wa.me/?text=${message}`, '_blank');
    }
}

// ================================================
// CONFIG VIEW RENDERING
// ================================================

function renderConfigView() {
    renderCategoriesList();
    updateProductCategorySelect();
}

// ================================================
// HOURS MANAGEMENT
// ================================================

function renderHoursConfig() {
    const hoursGrid = document.getElementById('hoursGrid');
    if (!hoursGrid) return;

    const hours = loadFromLocalStorage('hours') || DEFAULT_HOURS;

    loadDeliveryInfo();
    hoursGrid.innerHTML = hours.map((day, index) => `
        <div class="hours-item">
            <div class="hours-day">${day.day}</div>
            <input 
                type="time" 
                class="hours-input" 
                id="open-${index}" 
                value="${day.open}"
                ${day.closed ? 'disabled' : ''}
            >
            <input 
                type="time" 
                class="hours-input" 
                id="close-${index}" 
                value="${day.close}"
                ${day.closed ? 'disabled' : ''}
            >
            <div class="hours-toggle">
                <input 
                    type="checkbox" 
                    class="hours-checkbox" 
                    id="closed-${index}" 
                    ${day.closed ? 'checked' : ''}
                    onchange="toggleDayClosed(${index})"
                >
                <label for="closed-${index}" class="hours-label">Fechado</label>
            </div>
        </div>
    `).join('');
}

function loadDeliveryInfo() {
    const info = loadFromLocalStorage('deliveryInfo') || {};
    const timeInput = document.getElementById('deliveryTimeInput');
    const feeInput = document.getElementById('deliveryFeeInput');
    if (timeInput) timeInput.value = info.time || '';
    if (feeInput) feeInput.value = info.fee || '';
}

function toggleDayClosed(index) {
    const openInput = document.getElementById(`open-${index}`);
    const closeInput = document.getElementById(`close-${index}`);
    const closedCheckbox = document.getElementById(`closed-${index}`);

    const isClosed = closedCheckbox.checked;
    openInput.disabled = isClosed;
    closeInput.disabled = isClosed;
}

function saveHours() {
    const hours = loadFromLocalStorage('hours') || DEFAULT_HOURS;
    
    hours.forEach((day, index) => {
        const closedCheckbox = document.getElementById(`closed-${index}`);
        day.closed = closedCheckbox.checked;
        
        if (!day.closed) {
            day.open = document.getElementById(`open-${index}`).value;
            day.close = document.getElementById(`close-${index}`).value;
        }
    });

    saveToLocalStorage('hours', hours);
    saveToLocalStorage('deliveryInfo', {
        time: document.getElementById('deliveryTimeInput').value.trim(),
        fee: document.getElementById('deliveryFeeInput').value.trim()
    });
    renderBusinessInfo(); // Atualizar no cardápio também
    renderHero();
    alert('Horários salvos com sucesso!');
}

// ================================================
// CONFIG TAB SWITCHING
// ================================================

function switchConfigTab(tabName) {
    // Atualizar botões das abas
    const tabs = document.querySelectorAll('.config-tab');
    tabs.forEach(tab => {
        if (tab.dataset.tab === tabName) {
            tab.classList.add('active');
        } else {
            tab.classList.remove('active');
        }
    });

    // Atualizar conteúdo das abas
    const tabContents = document.querySelectorAll('.config-tab-content');
    tabContents.forEach(content => {
        content.classList.remove('active');
    });

    // Mostrar aba selecionada
    const selectedTab = document.getElementById(`${tabName}Tab`);
    if (selectedTab) {
        selectedTab.classList.add('active');
    }

    // Renderizar conteúdo conforme necessário
    if (tabName === 'hours') {
        renderHoursConfig();
    } else if (tabName === 'categories') {
        renderCategoriesList();
    } else if (tabName === 'products') {
        renderProductsList();
        updateProductCategorySelect();
    } else if (tabName === 'settings') {
        loadSettingsTab();
    }
}

// ================================================
// SETTINGS MANAGEMENT
// ================================================

function selectEmoji(emoji) {
    document.getElementById('categoryIcon').value = emoji;
    hideEmojiPicker();
}

function showEmojiPicker() {
    const picker = document.getElementById('emojiPicker');
    if (picker) {
        picker.style.display = 'flex';
    }
}

function hideEmojiPicker() {
    const picker = document.getElementById('emojiPicker');
    if (picker) {
        picker.style.display = 'none';
    }
}

// Fechar o emoji picker ao clicar fora dele
document.addEventListener('click', function(event) {
    const emojiPicker = document.getElementById('emojiPicker');
    const categoryIcon = document.getElementById('categoryIcon');
    
    if (emojiPicker && categoryIcon) {
        if (!emojiPicker.contains(event.target) && event.target !== categoryIcon) {
            hideEmojiPicker();
        }
    }
});

function toggleNotifications() {
    const checkbox = document.getElementById('enableNotifications');
    state.notificationsEnabled = checkbox.checked;
    saveToLocalStorage('notificationsEnabled', state.notificationsEnabled);
    
    const notificationDetails = document.getElementById('notificationDetails');
    if (notificationDetails) {
        notificationDetails.style.display = state.notificationsEnabled ? 'block' : 'none';
    }
}

function saveNotificationMessages() {
    const messages = {
        preparing: document.getElementById('msgPreparing').value.trim(),
        ready: document.getElementById('msgReady').value.trim(),
        delivered: document.getElementById('msgDelivered').value.trim()
    };

    const order = {
        preparing: parseInt(document.getElementById('orderPreparing').value) || 1,
        ready: parseInt(document.getElementById('orderReady').value) || 2,
        delivered: parseInt(document.getElementById('orderDelivered').value) || 3
    };

    const enabled = {
        preparing: document.getElementById('enablePreparing').checked,
        ready: document.getElementById('enableReady').checked,
        delivered: document.getElementById('enableDelivered').checked
    };

    if (!messages.preparing || !messages.ready || !messages.delivered) {
        alert('Por favor, preencha todas as mensagens.');
        return;
    }

    saveToLocalStorage('notificationMessages', messages);
    saveToLocalStorage('notificationOrder', order);
    saveToLocalStorage('notificationEnabled', enabled);
    
    updateNotificationPreview();
    toggleEditMode(); // Volta para modo visualização
    alert('Mensagens salvas com sucesso!');
}

function toggleEditMode() {
    const editMode = document.getElementById('notificationEditMode');
    const preview = document.getElementById('notificationPreview');
    const saveBtn = document.getElementById('saveNotificationBtn');
    const toggleBtn = document.getElementById('toggleEditBtn');

    const isEditing = editMode.style.display !== 'none';

    if (isEditing) {
        // Voltar para visualização
        editMode.style.display = 'none';
        preview.style.display = 'flex';
        saveBtn.style.display = 'none';
        toggleBtn.innerHTML = `
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
            </svg>
            Editar
        `;
    } else {
        // Entrar em modo de edição
        editMode.style.display = 'flex';
        preview.style.display = 'none';
        saveBtn.style.display = 'inline-flex';
        toggleBtn.innerHTML = `
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <line x1="18" y1="6" x2="6" y2="18"/>
                <line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
            Cancelar
        `;
    }
}

function updateNotificationSettings() {
    const enabled = {
        preparing: document.getElementById('enablePreparing').checked,
        ready: document.getElementById('enableReady').checked,
        delivered: document.getElementById('enableDelivered').checked
    };
    
    saveToLocalStorage('notificationEnabled', enabled);
}

function updateNotificationPreview() {
    const messages = loadFromLocalStorage('notificationMessages');
    const order = loadFromLocalStorage('notificationOrder');
    const enabled = loadFromLocalStorage('notificationEnabled');

    if (messages) {
        const previewPreparing = document.getElementById('previewPreparing');
        const previewReady = document.getElementById('previewReady');
        const previewDelivered = document.getElementById('previewDelivered');

        if (previewPreparing) previewPreparing.textContent = messages.preparing;
        if (previewReady) previewReady.textContent = messages.ready;
        if (previewDelivered) previewDelivered.textContent = messages.delivered;
    }

    if (enabled) {
        const enablePreparing = document.getElementById('enablePreparing');
        const enableReady = document.getElementById('enableReady');
        const enableDelivered = document.getElementById('enableDelivered');

        if (enablePreparing) enablePreparing.checked = enabled.preparing !== false;
        if (enableReady) enableReady.checked = enabled.ready !== false;
        if (enableDelivered) enableDelivered.checked = enabled.delivered !== false;
    }

    // Update order badges based on saved order
    if (order) {
        const items = [
            { status: 'preparing', order: order.preparing },
            { status: 'ready', order: order.ready },
            { status: 'delivered', order: order.delivered }
        ];

        // Sort by order number
        items.sort((a, b) => a.order - b.order);

        // Update visual order
        const preview = document.getElementById('notificationPreview');
        if (preview) {
            const badges = preview.querySelectorAll('.order-badge');
            items.forEach((item, index) => {
                const badge = preview.querySelector(`#enable${item.status.charAt(0).toUpperCase() + item.status.slice(1)}`);
                if (badge && badge.parentElement) {
                    const badgeElement = badge.parentElement.querySelector('.order-badge');
                    if (badgeElement) {
                        badgeElement.textContent = `${index + 1}º`;
                    }
                }
            });
        }
    }
}

function loadNotificationMessages() {
    const savedMessages = loadFromLocalStorage('notificationMessages');
    const savedOrder = loadFromLocalStorage('notificationOrder');
    
    const defaultMessages = {
        preparing: '🍳 Seu pedido está sendo preparado com carinho!',
        ready: '✅ Seu pedido está pronto e saindo para entrega!',
        delivered: '🎉 Pedido entregue! Obrigado pela preferência!'
    };

    const defaultOrder = {
        preparing: 1,
        ready: 2,
        delivered: 3
    };

    const messages = savedMessages || defaultMessages;
    const order = savedOrder || defaultOrder;

    const msgPreparing = document.getElementById('msgPreparing');
    const msgReady = document.getElementById('msgReady');
    const msgDelivered = document.getElementById('msgDelivered');

    const orderPreparing = document.getElementById('orderPreparing');
    const orderReady = document.getElementById('orderReady');
    const orderDelivered = document.getElementById('orderDelivered');

    if (msgPreparing) msgPreparing.value = messages.preparing;
    if (msgReady) msgReady.value = messages.ready;
    if (msgDelivered) msgDelivered.value = messages.delivered;

    if (orderPreparing) orderPreparing.value = order.preparing;
    if (orderReady) orderReady.value = order.ready;
    if (orderDelivered) orderDelivered.value = order.delivered;

    updateNotificationPreview();
}

function loadSettingsTab() {
    const checkbox = document.getElementById('enableNotifications');
    if (checkbox) {
        checkbox.checked = state.notificationsEnabled;
        toggleNotifications(); // Update UI
    }
    loadNotificationMessages();
}

// ================================================
// PRODUCT MANAGEMENT
// ================================================

// Placeholders dinâmicos baseados na categoria
const CATEGORY_PLACEHOLDERS = {
    burgers: {
        name: 'Ex: Double Bacon Cheese',
        description: 'Ex: Dois blends de 160g, muito bacon crocante e cheddar cremoso.',
        price: '42.00'
    },
    sides: {
        name: 'Ex: Batata Rústica',
        description: 'Ex: Porção individual de batatas fritas com alecrim e páprica.',
        price: '18.00'
    },
    drinks: {
        name: 'Ex: Soda Italiana Maçã Verde',
        description: 'Ex: Refrescante soda artesanal de maçã verde com gelo.',
        price: '14.00'
    },
    desserts: {
        name: 'Ex: Brownie com Sorvete',
        description: 'Ex: Brownie de chocolate belga morno com sorvete de baunilha.',
        price: '22.00'
    }
};

function updatePlaceholders() {
    const category = document.getElementById('productCategory').value;
    const placeholders = CATEGORY_PLACEHOLDERS[category];
    
    if (placeholders) {
        document.getElementById('productName').placeholder = placeholders.name;
        document.getElementById('productDescription').placeholder = placeholders.description;
        document.getElementById('productPrice').placeholder = placeholders.price;
    }
}

function handleImageUpload(event) {
    const file = event.target.files[0];
    if (!file) return;

    // Validar tipo de arquivo
    if (!file.type.startsWith('image/')) {
        alert('Por favor, selecione apenas arquivos de imagem.');
        return;
    }

    // Validar tamanho (máximo 5MB)
    if (file.size > 5 * 1024 * 1024) {
        alert('A imagem deve ter no máximo 5MB.');
        return;
    }

    // Converter para base64
    const reader = new FileReader();
    reader.onload = function(e) {
        const imageData = e.target.result;
        document.getElementById('productImage').value = imageData;
        showImagePreview(imageData);
    };
    reader.readAsDataURL(file);
}

function handleImageUrl(event) {
    const url = event.target.value.trim();
    if (url) {
        document.getElementById('productImage').value = url;
        showImagePreview(url);
    }
}

function showImagePreview(imageSrc) {
    const previewContainer = document.getElementById('imagePreview');
    const previewImg = document.getElementById('previewImg');
    
    if (imageSrc) {
        previewImg.src = imageSrc;
        previewContainer.style.display = 'block';
    } else {
        previewContainer.style.display = 'none';
    }
}

function handleProductSubmit(event) {
    event.preventDefault();

    const id = document.getElementById('productId').value;
    const category = document.getElementById('productCategory').value;
    const name = document.getElementById('productName').value.trim();
    const description = document.getElementById('productDescription').value.trim();
    const price = parseFloat(document.getElementById('productPrice').value);
    const image = document.getElementById('productImage').value.trim();

    if (!name || !description || !price || !image) {
        alert('Por favor, preencha todos os campos.');
        return;
    }

    if (id) {
        // Edit existing product
        const index = PRODUCTS.findIndex(p => p.id == id);
        if (index !== -1) {
            PRODUCTS[index] = { id: parseInt(id), category, name, description, price, image };
        }
    } else {
        // Add new product
        const newId = PRODUCTS.length > 0 ? Math.max(...PRODUCTS.map(p => p.id)) + 1 : 1;
        PRODUCTS.push({ id: newId, category, name, description, price, image });
    }

    saveToLocalStorage('products', PRODUCTS);
    resetProductForm();
    renderConfigView();
    renderProducts(); // Update menu view
    
    alert(id ? 'Produto atualizado com sucesso!' : 'Produto adicionado com sucesso!');
}

function resetProductForm() {
    document.getElementById('productForm').reset();
    document.getElementById('productId').value = '';
    document.getElementById('productImage').value = '';
    document.getElementById('productImageUrl').value = '';
    document.getElementById('imagePreview').style.display = 'none';
    updatePlaceholders(); // Restaurar placeholders padrão
}

function editProduct(productId) {
    const product = PRODUCTS.find(p => p.id === productId);
    if (!product) return;

    document.getElementById('productId').value = product.id;
    document.getElementById('productCategory').value = product.category;
    document.getElementById('productName').value = product.name;
    document.getElementById('productDescription').value = product.description;
    document.getElementById('productPrice').value = product.price;
    document.getElementById('productImage').value = product.image;
    
    // Atualizar campo de URL ou mostrar preview da imagem
    if (product.image.startsWith('data:')) {
        // É uma imagem em base64
        document.getElementById('productImageUrl').value = '';
    } else {
        // É uma URL
        document.getElementById('productImageUrl').value = product.image;
    }
    
    showImagePreview(product.image);
    updatePlaceholders();

    // Scroll to form
    document.getElementById('productForm').scrollIntoView({ behavior: 'smooth', block: 'start' });
}
function duplicateProduct(productId) {
    const product = PRODUCTS.find(p => p.id === productId);
    if (!product) return;

    const newId = PRODUCTS.length > 0 ? Math.max(...PRODUCTS.map(p => p.id)) + 1 : 1;
    const duplicatedProduct = {
        ...product,
        id: newId,
        name: product.name + ' (Cópia)'
    };

    PRODUCTS.push(duplicatedProduct);
    saveToLocalStorage('products', PRODUCTS);
    renderConfigView();
    renderProducts();
    alert('Produto duplicado com sucesso!');
}
function duplicateProduct(productId) {
    const product = PRODUCTS.find(p => p.id === productId);
    if (!product) return;

    const newId = PRODUCTS.length > 0 ? Math.max(...PRODUCTS.map(p => p.id)) + 1 : 1;
    const duplicatedProduct = {
        ...product,
        id: newId,
        name: product.name + ' (Cópia)'
    };

    PRODUCTS.push(duplicatedProduct);
    saveToLocalStorage('products', PRODUCTS);
    renderConfigView();
    renderProducts();
    alert('Produto duplicado com sucesso!');
}

function deleteProduct(productId) {
    if (!confirm('Tem certeza que deseja excluir este produto?')) {
        return;
    }

    const index = PRODUCTS.findIndex(p => p.id === productId);
    if (index !== -1) {
        PRODUCTS.splice(index, 1);
        saveToLocalStorage('products', PRODUCTS);
        renderConfigView();
        renderProducts(); // Update menu view
        alert('Produto excluído com sucesso!');
    }
}

function renderProductsList() {
    const productsList = document.getElementById('productsList');
    if (!productsList) return;

    if (PRODUCTS.length === 0) {
        productsList.innerHTML = `
            <div class="empty-state">
                <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <circle cx="12" cy="12" r="10"/>
                    <line x1="12" y1="8" x2="12" y2="12"/>
                    <line x1="12" y1="16" x2="12.01" y2="16"/>
                </svg>
                <p>Nenhum produto cadastrado ainda.</p>
            </div>
        `;
        return;
    }

    productsList.innerHTML = PRODUCTS.map(product => `
        <div class="product-config-item">
            <div class="product-config-image">
                <img src="${product.image}" alt="${product.name}" onerror="this.src='https://via.placeholder.com/150'">
            </div>
            <div class="product-config-info">
                <div class="product-config-category">${CATEGORIES.find(c => c.id === product.category)?.name || product.category}</div>
                <h3 class="product-config-name">${product.name}</h3>
                <p class="product-config-description">${product.description}</p>
                <div class="product-config-price">R$ ${formatPrice(product.price)}</div>
            </div>
            <div class="product-config-actions">
                <button class="btn-icon edit" onclick="editProduct(${product.id})" title="Editar">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                        <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
                    </svg>
                </button>
                <button class="btn-icon duplicate" onclick="duplicateProduct(${product.id})" title="Duplicar">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <rect x="9" y="9" width="13" height="13" rx="2" ry="2"/>
                        <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>
                    </svg>
                </button>
                <button class="btn-icon delete" onclick="deleteProduct(${product.id})" title="Excluir">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <polyline points="3 6 5 6 21 6"/>
                        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
                    </svg>
                </button>
            </div>
        </div>
    `).join('');
}

// ================================================
// CATEGORIES MANAGEMENT
// ================================================

function handleCategorySubmit(event) {
    event.preventDefault();

    const id = document.getElementById('categoryId').value;
    const name = document.getElementById('categoryName').value.trim();
    const icon = document.getElementById('categoryIcon').value.trim() || '📦';
    const visible = document.getElementById('categoryVisible').checked;

    if (!name) {
        alert('Por favor, preencha o nome da categoria.');
        return;
    }

    // Generate ID from name
    const generatedId = name.toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9]/g, '_');

    if (id) {
        // Edit existing category
        const index = CATEGORIES.findIndex(c => c.id === id);
        if (index !== -1) {
            CATEGORIES[index] = { id, name, icon, visible };
        }
    } else {
        // Check if ID already exists
        if (CATEGORIES.find(c => c.id === generatedId)) {
            alert('Já existe uma categoria com esse nome.');
            return;
        }
        // Add new category
        CATEGORIES.push({ id: generatedId, name, icon, visible });
    }

    saveToLocalStorage('categories', CATEGORIES);
    resetCategoryForm();
    renderCategoriesList();
    updateProductCategorySelect();
    renderCategoriesNav(); // Update menu navigation
    renderProducts(); // Update menu view
    
    alert(id ? 'Categoria atualizada com sucesso!' : 'Categoria adicionada com sucesso!');
}

function resetCategoryForm() {
    document.getElementById('categoryForm').reset();
    document.getElementById('categoryId').value = '';
    document.getElementById('categoryVisible').checked = true;
    document.getElementById('categorySubmitBtn').innerHTML = `
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="12" y1="5" x2="12" y2="19"/>
            <line x1="5" y1="12" x2="19" y2="12"/>
        </svg>
        Adicionar Categoria
    `;
    document.getElementById('cancelCategoryBtn').style.display = 'none';
}

function editCategory(categoryId) {
    const category = CATEGORIES.find(c => c.id === categoryId);
    if (!category) return;

    document.getElementById('categoryId').value = category.id;
    document.getElementById('categoryName').value = category.name;
    document.getElementById('categoryIcon').value = category.icon;
    document.getElementById('categoryVisible').checked = category.visible !== false;
    
    document.getElementById('categorySubmitBtn').innerHTML = `
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
            <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
        </svg>
        Atualizar Categoria
    `;
    document.getElementById('cancelCategoryBtn').style.display = 'inline-flex';

    // Scroll to form
    document.getElementById('categoryForm').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function cancelCategoryEdit() {
    resetCategoryForm();
}

function toggleCategoryVisibility(categoryId) {
    const category = CATEGORIES.find(c => c.id === categoryId);
    if (!category) return;

    category.visible = !category.visible;
    saveToLocalStorage('categories', CATEGORIES);
    renderCategoriesList();
    renderCategoriesNav(); // Update menu navigation
    renderProducts(); // Update menu view
}

function deleteCategory(categoryId) {
    // Check if category is being used
    const productsUsingCategory = PRODUCTS.filter(p => p.category === categoryId);
    if (productsUsingCategory.length > 0) {
        alert(`Não é possível excluir esta categoria pois ${productsUsingCategory.length} produto(s) estão usando ela.`);
        return;
    }

    if (!confirm('Tem certeza que deseja excluir esta categoria?')) {
        return;
    }

    const index = CATEGORIES.findIndex(c => c.id === categoryId);
    if (index !== -1) {
        CATEGORIES.splice(index, 1);
        saveToLocalStorage('categories', CATEGORIES);
        renderCategoriesList();
        updateProductCategorySelect();
        renderCategoriesNav(); // Update menu navigation
        renderProducts();
        alert('Categoria excluída com sucesso!');
    }
}

function renderCategoriesList() {
    const categoriesList = document.getElementById('categoriesList');
    if (!categoriesList) return;

    if (CATEGORIES.length === 0) {
        categoriesList.innerHTML = `
            <div class="empty-state">
                <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <rect x="3" y="3" width="7" height="7"/>
                    <rect x="14" y="3" width="7" height="7"/>
                    <rect x="14" y="14" width="7" height="7"/>
                    <rect x="3" y="14" width="7" height="7"/>
                </svg>
                <p>Nenhuma categoria cadastrada ainda.</p>
            </div>
        `;
        return;
    }

    categoriesList.innerHTML = CATEGORIES.map(category => {
        const productsCount = PRODUCTS.filter(p => p.category === category.id).length;
        const isVisible = category.visible !== false;
        return `
        <div class="product-item" style="${!isVisible ? 'opacity: 0.6;' : ''}">
            <div class="product-item-image">
                <span style="font-size: 2rem;">${category.icon}</span>
            </div>
            <div class="product-item-info">
                <h3>${category.name}</h3>
                <p class="product-item-description">
                    ${productsCount} produto(s)
                    <span style="margin-left: 0.5rem; padding: 0.125rem 0.5rem; border-radius: 0.25rem; font-size: 0.625rem; font-weight: 700; ${isVisible ? 'background: #d1fae5; color: #065f46;' : 'background: #fee2e2; color: #991b1b;'}">
                        ${isVisible ? '✓ Visível' : '✕ Oculta'}
                    </span>
                </p>
            </div>
            <div class="product-item-actions">
                <button class="btn-icon ${isVisible ? 'success' : 'warning'}" onclick="toggleCategoryVisibility('${category.id}')" title="${isVisible ? 'Ocultar do menu' : 'Mostrar no menu'}">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        ${isVisible ? '<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>' : '<path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/>'}
                    </svg>
                </button>
                <button class="btn-icon" onclick="editCategory('${category.id}')" title="Editar">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                        <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
                    </svg>
                </button>
                <button class="btn-icon delete" onclick="deleteCategory('${category.id}')" title="Excluir">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <polyline points="3 6 5 6 21 6"/>
                        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
                    </svg>
                </button>
            </div>
        </div>
    `}).join('');
}

function updateProductCategorySelect() {
    const categorySelect = document.getElementById('productCategory');
    if (!categorySelect) return;

    categorySelect.innerHTML = CATEGORIES.map(cat => 
        `<option value="${cat.id}">${cat.icon} ${cat.name}</option>`
    ).join('');
}

// ================================================
// INITIALIZATION
// ================================================

function renderCategoriesNav() {
    const categoriesNav = document.querySelector('.categories-list');
    if (!categoriesNav) return;

    // Filter only visible categories
    const visibleCategories = CATEGORIES.filter(cat => cat.visible !== false);
    
    if (visibleCategories.length === 0) {
        categoriesNav.innerHTML = `
            <div style="text-align: center; padding: 1rem; color: var(--color-gray-400);">
                <p>Nenhuma categoria disponível no momento.</p>
            </div>
        `;
        return;
    }

    categoriesNav.innerHTML = visibleCategories.map((category, index) => `
        <button class="category-btn ${index === 0 ? 'active' : ''}" 
                data-category="${category.id}" 
                onclick="setActiveCategory('${category.id}')">
            <span class="category-icon">${category.icon}</span>
            <span class="category-name">${category.name}</span>
        </button>
    `).join('');

    // Set first visible category as active
    if (visibleCategories.length > 0) {
        state.activeCategory = visibleCategories[0].id;
    }
}

function initializeApp() {
    console.log('🚀 Initializing app...');
    console.log('📦 Products loaded:', PRODUCTS.length);

    // Load saved cart
    const savedCart = loadFromLocalStorage('cart');
    if (savedCart) {
        state.cart = savedCart;
        updateCartUI();
    }

    // Render categories navigation
    renderCategoriesNav();

    // Render initial products
    renderProducts();

    // Render business info in menu
    renderBusinessInfo();
    renderHero();
    setInterval(renderHero, 60000); // keep open/closed status fresh

    // Setup keyboard shortcuts
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            closeCart();
        }
    });

    console.log('✅ App initialized successfully!');
}

// ================================================
// START APPLICATION
// ================================================

// Wait for DOM to be ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeApp);
} else {
    initializeApp();
}

// Make functions available globally
window.switchView = switchView;
window.setActiveCategory = setActiveCategory;
window.addToCart = addToCart;
window.removeFromCart = removeFromCart;
window.updateQuantity = updateQuantity;
window.openCart = openCart;
window.closeCart = closeCart;
window.handleCheckout = handleCheckout;
window.updateOrderStatus = updateOrderStatus;
window.shareMenu = shareMenu;
window.handleProductSubmit = handleProductSubmit;
window.editProduct = editProduct;
window.duplicateProduct = duplicateProduct;
window.deleteProduct = deleteProduct;
window.resetProductForm = resetProductForm;
window.saveHours = saveHours;
window.toggleDayClosed = toggleDayClosed;
window.updatePlaceholders = updatePlaceholders;
window.handleImageUpload = handleImageUpload;
window.handleImageUrl = handleImageUrl;
window.switchConfigTab = switchConfigTab;
window.filterOrdersByStatus = filterOrdersByStatus;
window.filterOrders = filterOrders;
