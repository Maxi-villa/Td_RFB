// TiendaSimple - JavaScript puro
(() => {
  const products = [
    { id: 'p1', name: 'Auriculares Bluetooth X1', price: 59.99, category: 'electronica', stock: 12, img: 'images/product1.svg', desc: 'Auriculares inalámbricos con cancelación ligera de ruido y batería de larga duración.' },
    { id: 'p2', name: 'Lámpara LED Mesa', price: 39.5, category: 'hogar', stock: 8, img: 'images/product2.svg', desc: 'Lámpara de escritorio con brillo ajustable y puerto USB para cargar dispositivos.' },
    { id: 'p3', name: 'Mochila Outdoor 20L', price: 74.0, category: 'outdoor', stock: 5, img: 'images/product3.svg', desc: 'Mochila ligera y resistente al agua, ideal para trekking y viajes diarios.' },
    { id: 'p4', name: 'Smartwatch S3', price: 129.99, category: 'electronica', stock: 6, img: 'images/product4.svg', desc: 'Rastreador de actividad, notificaciones y monitor de frecuencia cardíaca.' },
    { id: 'p5', name: 'Set de Cocina 3 Piezas', price: 45.0, category: 'hogar', stock: 10, img: 'images/product5.svg', desc: 'Sartenes antiadherentes, aptos para inducción y con recubrimiento duradero.' },
    { id: 'p6', name: 'Botella Térmica 1L', price: 24.75, category: 'outdoor', stock: 20, img: 'images/product6.svg', desc: 'Mantiene líquidos calientes o fríos por horas, tapa hermética y diseño ergonómico.' }
  ];

  // DOM refs
  const productsGrid = document.getElementById('productsGrid');
  const cartBtn = document.getElementById('cartBtn');
  const cartCount = document.getElementById('cartCount');
  const cartDrawer = document.getElementById('cartDrawer');
  const cartItemsEl = document.getElementById('cartItems');
  const subtotalEl = document.getElementById('subtotal');
  const shippingEl = document.getElementById('shipping');
  const totalEl = document.getElementById('total');
  const checkoutBtn = document.getElementById('checkoutBtn');
  const closeCartBtn = document.getElementById('closeCart');
  const searchInput = document.getElementById('searchInput');
  const sortSelect = document.getElementById('sortSelect');
  const categoryFilter = document.getElementById('categoryFilter');
  const priceRange = document.getElementById('priceRange');
  const priceValue = document.getElementById('priceValue');
  const clearFilters = document.getElementById('clearFilters');

  // Product modal refs
  const productModal = document.getElementById('productModal');
  const modalImage = document.getElementById('modalImage');
  const modalTitle = document.getElementById('modalTitle');
  const modalDesc = document.getElementById('modalDesc');
  const modalPrice = document.getElementById('modalPrice');
  const modalQty = document.getElementById('modalQty');
  const modalAdd = document.getElementById('modalAdd');
  const closeProduct = document.getElementById('closeProduct');

  // Cart state (persist in localStorage)
  let cart = JSON.parse(localStorage.getItem('ts_cart') || '[]');

  // Utilities
  const format = (n) => Number(n).toFixed(2);
  const saveCart = () => { localStorage.setItem('ts_cart', JSON.stringify(cart)); };

  // Render products with optional filters
  function renderProducts() {
    const q = searchInput.value.trim().toLowerCase();
    const cat = categoryFilter.value;
    const maxPrice = Number(priceRange.value);
    const sort = sortSelect.value;

    let list = products.filter(p => {
      if (cat !== 'all' && p.category !== cat) return false;
      if (p.price > maxPrice) return false;
      if (q && !(p.name.toLowerCase().includes(q) || p.desc.toLowerCase().includes(q))) return false;
      return true;
    });

    if (sort === 'price-asc') list.sort((a,b) => a.price - b.price);
    if (sort === 'price-desc') list.sort((a,b) => b.price - a.price);
    if (sort === 'name-asc') list.sort((a,b) => a.name.localeCompare(b.name));

    productsGrid.innerHTML = '';
    for (const p of list) {
      const card = document.createElement('article');
      card.className = 'card';
      card.innerHTML = `
        <img src="${p.img}" alt="${p.name}" loading="lazy">
        <div class="title">${p.name}</div>
        <div class="desc" title="${p.desc}">${p.desc.substring(0,80)}${p.desc.length>80?'…':''}</div>
        <div class="controls">
          <div class="badge">${p.category}</div>
          <div class="price">$${format(p.price)}</div>
        </div>
        <div style="display:flex;gap:8px;margin-top:8px">
          <button class="btn-view" data-id="${p.id}">Ver</button>
          <button class="btn-add" data-id="${p.id}">Agregar</button>
        </div>
      `;
      productsGrid.appendChild(card);
    }

    // Attach events
    document.querySelectorAll('.btn-add').forEach(b => b.onclick = () => addToCart(b.dataset.id, 1));
    document.querySelectorAll('.btn-view').forEach(b => b.onclick = () => openProductModal(b.dataset.id));
  }

  // Cart operations
  function addToCart(id, qty=1){
    const product = products.find(p=>p.id===id);
    if(!product) return alert('Producto no encontrado');
    const existing = cart.find(i=>i.id===id);
    if(existing){
      if(existing.qty + qty > product.stock) return alert('Cantidad supera stock disponible.');
      existing.qty += qty;
    } else {
      if(qty > product.stock) return alert('Cantidad supera stock disponible.');
      cart.push({ id, qty });
    }
    saveCart();
    updateCartUI();
    // small animation on cart button
    cartBtn.animate([{ transform: 'scale(1.05)' }, { transform: 'scale(1)' }], { duration: 150 });
  }

  function removeFromCart(id){
    cart = cart.filter(i=>i.id!==id);
    saveCart();
    updateCartUI();
  }

  function changeQty(id, qty){
    const item = cart.find(i=>i.id===id);
    const product = products.find(p=>p.id===id);
    if(!item || !product) return;
    if(qty < 1) return removeFromCart(id);
    if(qty > product.stock) { alert('Cantidad supera stock'); return; }
    item.qty = qty;
    saveCart();
    updateCartUI();
  }

  function computeTotals(){
    let subtotal = 0;
    for(const it of cart){
      const p = products.find(x=>x.id===it.id);
      subtotal += p.price * it.qty;
    }
    // shipping rule simple
    const shipping = subtotal > 100 ? 0 : subtotal === 0 ? 0 : 9.99;
    const total = subtotal + shipping;
    return { subtotal, shipping, total };
  }

  function updateCartUI(){
    cartCount.textContent = cart.reduce((s,i)=>s+i.qty,0);
    cartItemsEl.innerHTML = '';
    if(cart.length===0){
      cartItemsEl.innerHTML = '<p>El carrito está vacío.</p>';
    } else {
      for(const it of cart){
        const p = products.find(x=>x.id===it.id);
        const div = document.createElement('div');
        div.className = 'cart-item';
        div.innerHTML = `
          <img src="${p.img}" alt="${p.name}">
          <div style="flex:1">
            <div style="font-weight:700">${p.name}</div>
            <div>$${format(p.price)} x ${it.qty} = <strong>$${format(p.price*it.qty)}</strong></div>
            <div style="margin-top:6px;display:flex;gap:6px;align-items:center">
              <input class="qty-input" type="number" min="1" value="${it.qty}" data-id="${it.id}">
              <button class="remove" data-id="${it.id}">Eliminar</button>
            </div>
          </div>
        `;
        cartItemsEl.appendChild(div);
      }
      // attach qty change and remove
      cartItemsEl.querySelectorAll('.qty-input').forEach(inp => {
        inp.addEventListener('change', (e) => {
          const id = e.target.dataset.id;
          const qty = Number(e.target.value) || 1;
          changeQty(id, qty);
        });
      });
      cartItemsEl.querySelectorAll('.remove').forEach(b => b.onclick = () => removeFromCart(b.dataset.id));
    }

    const totals = computeTotals();
    subtotalEl.textContent = format(totals.subtotal);
    shippingEl.textContent = format(totals.shipping);
    totalEl.textContent = format(totals.total);
  }

  // Cart open/close
  cartBtn.addEventListener('click', () => {
    cartDrawer.showModal();
    updateCartUI();
  });
  closeCartBtn.addEventListener('click', () => cartDrawer.close());
  checkoutBtn.addEventListener('click', () => {
    if(cart.length===0) return alert('El carrito está vacío.');
    // Simulate checkout flow: simple form prompt
    const name = prompt('Nombre para la compra (simulado):');
    if(!name) return;
    // clear cart and show success
    cart = [];
    saveCart();
    updateCartUI();
    alert(`Compra simulada realizada. Gracias, ${name}!`);
    cartDrawer.close();
  });

  // Product modal logic
  function openProductModal(id){
    const p = products.find(x=>x.id===id);
    if(!p) return;
    modalImage.src = p.img;
    modalTitle.textContent = p.name;
    modalDesc.textContent = p.desc;
    modalPrice.textContent = '$' + format(p.price);
    modalQty.value = 1;
    modalAdd.onclick = () => {
      const qty = Number(modalQty.value) || 1;
      addToCart(id, qty);
      productModal.close();
    };
    productModal.showModal();
  }
  closeProduct.addEventListener('click', () => productModal.close());

  // Filters/search events
  searchInput.addEventListener('input', renderProducts);
  sortSelect.addEventListener('change', renderProducts);
  categoryFilter.addEventListener('change', renderProducts);
  priceRange.addEventListener('input', () => { priceValue.textContent = priceRange.value; renderProducts(); });
  clearFilters.addEventListener('click', () => {
    categoryFilter.value = 'all';
    priceRange.value = 500;
    priceValue.textContent = '500';
    searchInput.value = '';
    sortSelect.value = 'default';
    renderProducts();
  });

  // Initial render
  priceValue.textContent = priceRange.value;
  renderProducts();
  updateCartUI();

  // Expose for debugging (optional)
  window.tiendaSimple = { products, get cart(){ return cart; }, addToCart };
})();