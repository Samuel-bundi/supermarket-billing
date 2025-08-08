document.addEventListener('DOMContentLoaded', function() {
  let cart = [];
  let products = []; // This should be loaded from your DB or LocalStorage

  const productCodeField = document.getElementById('product-code');
  const cartItemsContainer = document.getElementById('cart-items');
  const emptyCartMessage = document.getElementById('empty-cart-message');
  const finalizeSaleBtn = document.getElementById('finalize-sale');

  const cartSubtotalDisplay = document.getElementById('cart-subtotal');
  const cartDiscountDisplay = document.getElementById('cart-discount');
  const cartTaxDisplay = document.getElementById('cart-tax');
  const cartTotalDisplay = document.getElementById('cart-total');

  const addToCartBtn = document.getElementById('add-to-cart');

  function addToCart() {
    const code = productCodeField.value.trim();
    const product = products.find(p => p.code === code);

    if (!product) {
      showProductCodeError('Product not found');
      return;
    }

    const cartItem = cart.find(item => item.code === product.code);
    if (cartItem) {
      cartItem.quantity += 1;
    } else {
      cart.push({
        productId: product.id,
        code: product.code,
        name: product.name,
        price: product.price,
        quantity: 1
      });
    }

    clearProductCodeError();
    productCodeField.value = '';
    productCodeField.focus();
    renderCart();
    updateCartSummary();
  }

  function showProductCodeError(message) {
    const feedbackElement = document.getElementById('product-code-feedback');
    productCodeField.classList.add('is-invalid');
    feedbackElement.textContent = message;
    feedbackElement.style.display = 'block';
  }

  function clearProductCodeError() {
    const feedbackElement = document.getElementById('product-code-feedback');
    productCodeField.classList.remove('is-invalid');
    feedbackElement.style.display = 'none';
  }

  function renderCart() {
    if (cart.length === 0) {
      cartItemsContainer.innerHTML = '';
      emptyCartMessage.style.display = 'block';
      finalizeSaleBtn.disabled = true;
      return;
    }

    emptyCartMessage.style.display = 'none';
    finalizeSaleBtn.disabled = false;
    cartItemsContainer.innerHTML = '';

    cart.forEach((item, index) => {
      const subtotal = item.price * item.quantity;
      const cartItemDiv = document.createElement('div');
      cartItemDiv.className = 'cart-item d-flex justify-content-between align-items-center';
      cartItemDiv.innerHTML = `
        <div>
          <h6>${item.name}</h6>
          <div>Code: ${item.code}</div>
          <div>$${item.price.toFixed(2)} each</div>
        </div>
        <div class="qty-control">
          <button data-index="${index}" class="decrease-qty">-</button>
          <input type="text" value="${item.quantity}" readonly>
          <button data-index="${index}" class="increase-qty">+</button>
        </div>
        <div>
          <div>$${subtotal.toFixed(2)}</div>
          <button class="remove-item" data-index="${index}">Remove</button>
        </div>
      `;
      cartItemsContainer.appendChild(cartItemDiv);
    });

    document.querySelectorAll('.decrease-qty').forEach(btn => {
      btn.addEventListener('click', e => {
        const index = e.target.dataset.index;
        decreaseItemQuantity(index);
      });
    });

    document.querySelectorAll('.increase-qty').forEach(btn => {
      btn.addEventListener('click', e => {
        const index = e.target.dataset.index;
        increaseItemQuantity(index);
      });
    });

    document.querySelectorAll('.remove-item').forEach(btn => {
      btn.addEventListener('click', e => {
        const index = e.target.dataset.index;
        removeCartItem(index);
      });
    });
  }

  function decreaseItemQuantity(index) {
    if (cart[index].quantity > 1) {
      cart[index].quantity -= 1;
    } else {
      removeCartItem(index);
    }
    renderCart();
    updateCartSummary();
  }

  function increaseItemQuantity(index) {
    cart[index].quantity += 1;
    renderCart();
    updateCartSummary();
  }

  function removeCartItem(index) {
    cart.splice(index, 1);
    renderCart();
    updateCartSummary();
  }

  function updateCartSummary() {
    const subtotal = cart.reduce((total, item) => total + (item.price * item.quantity), 0);
    let discount = subtotal >= 100 ? subtotal * 0.1 : 0;
    const afterDiscount = subtotal - discount;
    const tax = afterDiscount * 0.1;
    const total = afterDiscount + tax;

    cartSubtotalDisplay.textContent = `$${subtotal.toFixed(2)}`;
    cartDiscountDisplay.textContent = `$${discount.toFixed(2)}`;
    cartTaxDisplay.textContent = `$${tax.toFixed(2)}`;
    cartTotalDisplay.textContent = `$${total.toFixed(2)}`;
  }

  addToCartBtn.addEventListener('click', addToCart);
  productCodeField.addEventListener('keypress', e => {
    if (e.key === 'Enter') addToCart();
  });
});
