
let cartItems = [];


document.addEventListener('DOMContentLoaded', function() {
    
    const savedCart = localStorage.getItem('cartItems');
    cartItems = savedCart ? JSON.parse(savedCart) : [];
    
    updateCart();
    setupCartEventListeners();
    
    
    if (document.querySelector('.offers-section')) {
        setupSpecialOffersPage();
    }
});

function setupCartEventListeners() {
    
    document.querySelectorAll('.add-to-cart').forEach(btn => {
        btn.addEventListener('click', function() {
            const productCard = this.closest('.slide, .coffee-item, .equipment-item, .offer-card');
            if (!productCard) return;
            
            const productName = productCard.querySelector('h3').textContent;
            const priceElement = productCard.querySelector('.price, .discounted-price');
            const productPrice = parseFloat(priceElement.textContent.replace(/[^0-9.]/g, ''));
            const productImage = productCard.querySelector('img')?.src || 'images/default-product.jpg';
            const descriptionElement = productCard.querySelector('.description, .offer-description');
            const productDescription = descriptionElement?.textContent || '';
            
            addToCart(productName, productPrice, productImage, productDescription);
        });
    });

    
    const clearCartBtn = document.querySelector('.clear-cart-btn');
    if (clearCartBtn) {
        clearCartBtn.addEventListener('click', clearCart);
    }

    
    const checkoutBtn = document.querySelector('.checkout-btn');
    if (checkoutBtn) {
        checkoutBtn.addEventListener('click', function() {
            if (cartItems.length === 0) {
                showAlert('Your cart is empty!');
                return;
            }
            alert('Proceeding to checkout!');
        });
    }
}

function setupSpecialOffersPage() {
    
    const joinNowBtn = document.querySelector('.join-now');
    if (joinNowBtn) {
        joinNowBtn.addEventListener('click', function() {
            alert('Redirecting to loyalty program signup...');
        });
    }
    
    
    const subscriptionModal = document.getElementById('subscriptionModal');
    if (subscriptionModal) {
        document.querySelectorAll('.subscribe-btn').forEach(btn => {
            btn.addEventListener('click', function() {
                const planCard = this.closest('.plan-card');
                const planName = planCard.querySelector('h3').textContent;
                const planPrice = planCard.querySelector('.plan-price').textContent;
                
                document.getElementById('subscriptionPlan').value = planName;
                document.querySelector('.modal-content h2').textContent = `Subscribe to: ${planName} (${planPrice})`;
                subscriptionModal.style.display = 'block';
            });
        });

        document.querySelector('#subscriptionModal .close').addEventListener('click', function() {
            subscriptionModal.style.display = 'none';
        });

        window.addEventListener('click', function(e) {
            if (e.target === subscriptionModal) {
                subscriptionModal.style.display = 'none';
            }
        });

        
        document.getElementById('subscriptionForm')?.addEventListener('submit', function(e) {
            e.preventDefault();
            const planName = document.getElementById('subscriptionPlan').value;
            const firstName = document.getElementById('subFirstName').value;
            const frequency = document.getElementById('deliveryFrequency').value;
            
            alert(`Thank you, ${firstName}! Your ${planName} subscription (${frequency} delivery) is now active.`);
            
            this.reset();
            subscriptionModal.style.display = 'none';
        });
    }
}

function addToCart(name, price, image, description = '') {
    
    const existingItem = cartItems.find(item => item.name === name);
    
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cartItems.push({
            name: name,
            price: price,
            image: image,
            description: description,
            quantity: 1
        });
    }
    
    updateCart();
    showAlert(`${name} added to cart!`);
}

function removeFromCart(index) {
    if (index >= 0 && index < cartItems.length) {
        const removedItem = cartItems[index].name;
        cartItems.splice(index, 1);
        updateCart();
        showAlert(`${removedItem} removed from cart`);
    }
}

function clearCart() {
    cartItems = [];
    updateCart();
    showAlert('Cart cleared!');
}

function updateCart() {
    
    localStorage.setItem('cartItems', JSON.stringify(cartItems));
    
    
    updateCartCount();
    
    
    updateCartPreview();
    
    
    if (document.querySelector('.cart-items')) {
        renderCartPage();
    }
}

function updateCartCount() {
    const cartCountElements = document.querySelectorAll('.cart-count');
    if (cartCountElements.length) {
        const totalItems = cartItems.reduce((total, item) => total + item.quantity, 0);
        cartCountElements.forEach(el => {
            el.textContent = totalItems;
        });
    }
}

function updateCartPreview() {
    const cartItemsPreview = document.querySelector('.cart-items-preview');
    const cartTotal = document.querySelector('.total-amount');
    
    if (cartItemsPreview) {
        cartItemsPreview.innerHTML = '';
        
        if (cartItems.length === 0) {
            cartItemsPreview.innerHTML = '<div class="empty-cart-message">Your cart is empty</div>';
            if (cartTotal) cartTotal.textContent = '$0.00';
            return;
        }
        
        cartItems.forEach((item, index) => {
            const cartItemElement = document.createElement('div');
            cartItemElement.className = 'cart-preview-item';
            
            cartItemElement.innerHTML = `
                <img src="${item.image}" alt="${item.name}">
                <div class="cart-preview-item-details">
                    <h4>${item.name}</h4>
                    <p>${item.quantity} × $${item.price.toFixed(2)}</p>
                    <button class="remove-preview-item" data-index="${index}">Remove</button>
                </div>
            `;
            
            cartItemsPreview.appendChild(cartItemElement);
        });
        
        
        document.querySelectorAll('.remove-preview-item').forEach(btn => {
            btn.addEventListener('click', function() {
                removeFromCart(parseInt(this.dataset.index));
            });
        });
        
        if (cartTotal) {
            const totalAmount = cartItems.reduce((total, item) => total + (item.price * item.quantity), 0);
            cartTotal.textContent = `$${totalAmount.toFixed(2)}`;
        }
    }
}

function renderCartPage() {
    const cartItemsContainer = document.querySelector('.cart-items');
    const cartSummary = document.querySelector('.cart-summary');
    
    cartItemsContainer.innerHTML = '';
    
    if (cartItems.length === 0) {
        cartItemsContainer.innerHTML = '<p class="empty-cart">Your cart is empty</p>';
        if (cartSummary) cartSummary.style.display = 'none';
        return;
    }
    
    if (cartSummary) cartSummary.style.display = 'block';
    
    
    const subtotal = cartItems.reduce((total, item) => total + (item.price * item.quantity), 0);
    const shipping = 5.99;
    const tax = subtotal * 0.0835; 
    const total = subtotal + shipping + tax;
    
    
    if (cartSummary) {
        document.querySelector('.subtotal').textContent = `$${subtotal.toFixed(2)}`;
        document.querySelector('.shipping').textContent = `$${shipping.toFixed(2)}`;
        document.querySelector('.tax').textContent = `$${tax.toFixed(2)}`;
        document.querySelector('.total').textContent = `$${total.toFixed(2)}`;
    }
    
    
    cartItems.forEach((item, index) => {
        const cartItemElement = document.createElement('div');
        cartItemElement.className = 'cart-item';
        const itemTotal = item.price * item.quantity;
        
        cartItemElement.innerHTML = `
            <img src="${item.image}" alt="${item.name}">
            <div class="item-details">
                <h3>${item.name}</h3>
                ${item.description ? `<p class="item-description">${item.description}</p>` : ''}
                <div class="price">$${item.price.toFixed(2)}</div>
            </div>
            <div class="item-quantity">
                <button class="quantity-btn minus" data-index="${index}">-</button>
                <input type="number" value="${item.quantity}" min="1" data-index="${index}">
                <button class="quantity-btn plus" data-index="${index}">+</button>
            </div>
            <div class="item-total">$${itemTotal.toFixed(2)}</div>
            <button class="remove-item" data-index="${index}"><i class="fas fa-times"></i></button>
        `;
        
        cartItemsContainer.appendChild(cartItemElement);
    });
    
    
    document.querySelectorAll('.quantity-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            const index = parseInt(this.dataset.index);
            const input = document.querySelector(`.item-quantity input[data-index="${index}"]`);
            let value = parseInt(input.value);
            
            if (this.classList.contains('minus')) {
                if (value > 1) {
                    input.value = value - 1;
                    cartItems[index].quantity = value - 1;
                }
            } else {
                input.value = value + 1;
                cartItems[index].quantity = value + 1;
            }
            
            updateCart();
        });
    });
    
    
    document.querySelectorAll('.item-quantity input').forEach(input => {
        input.addEventListener('change', function() {
            const index = parseInt(this.dataset.index);
            const value = parseInt(this.value);
            
            if (value >= 1) {
                cartItems[index].quantity = value;
                updateCart();
            } else {
                this.value = cartItems[index].quantity;
            }
        });
    });
    
    
    document.querySelectorAll('.remove-item').forEach(btn => {
        btn.addEventListener('click', function() {
            removeFromCart(parseInt(this.dataset.index));
        });
    });
}

function showAlert(message) {
    
    alert(message);
}

// When the page loads
document.addEventListener('DOMContentLoaded', function() {
    const modal = document.getElementById('welcomeModal');
    modal.classList.add('show'); // Show the modal
    
    // Close button functionality
    const closeBtn = modal.querySelector('.close');
    closeBtn.addEventListener('click', function() {
        modal.classList.remove('show');
    });
    
    // Close when clicking outside modal
    window.addEventListener('click', function(e) {
        if (e.target === modal) {
            modal.classList.remove('show');
        }
    });
});