const SUPABASE_URL = 'https://your-project.supabase.co';
const SUPABASE_ANON_KEY = 'your-anon-key';

class EcommerceApp {
    constructor() {
        this.products = [];
        this.cart = JSON.parse(localStorage.getItem('cart')) || [];
        this.currentCategory = 'all';
        this.currentProduct = null;
        this.init();
    }

    init() {
        this.initializeEventListeners();
        this.loadProducts();
        this.updateCartUI();
        this.initializeMobileMenu();
    }

    initializeEventListeners() {
        document.getElementById('cart-btn').addEventListener('click', () => this.toggleCart());
        document.getElementById('close-cart').addEventListener('click', () => this.closeCart());
        document.getElementById('checkout-btn').addEventListener('click', () => this.openCheckout());
        document.getElementById('close-modal').addEventListener('click', () => this.closeProductModal());
        document.getElementById('close-checkout').addEventListener('click', () => this.closeCheckout());
        document.getElementById('overlay').addEventListener('click', () => this.closeAllModals());

        document.getElementById('increase-qty').addEventListener('click', () => this.adjustModalQuantity(1));
        document.getElementById('decrease-qty').addEventListener('click', () => this.adjustModalQuantity(-1));
        document.getElementById('modal-add-to-cart').addEventListener('click', () => this.addToCartFromModal());

        document.getElementById('checkout-form').addEventListener('submit', (e) => this.processOrder(e));

        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.filterProducts(e.target.dataset.category));
        });

        document.querySelector('.contact-form').addEventListener('submit', (e) => this.submitContact(e));

        window.addEventListener('scroll', () => this.updateNavbar());
    }

    async loadProducts() {
        document.getElementById('loading').style.display = 'block';
        
        try {
            const products = await this.fetchProductsFromSupabase();
            if (products && products.length > 0) {
                this.products = products;
            } else {
                this.products = this.getDemoProducts();
            }
        } catch (error) {
            console.log('Using demo products');
            this.products = this.getDemoProducts();
        }

        this.renderProducts();
        document.getElementById('loading').style.display = 'none';
    }

    async fetchProductsFromSupabase() {
        try {
            const response = await fetch(`${SUPABASE_URL}/rest/v1/products`, {
                headers: {
                    'apikey': SUPABASE_ANON_KEY,
                    'Authorization': `Bearer ${SUPABASE_ANON_KEY}`
                }
            });
            
            if (response.ok) {
                return await response.json();
            }
            throw new Error('Failed to fetch');
        } catch (error) {
            throw error;
        }
    }

    getDemoProducts() {
        return [
            {
                id: 1,
                name: 'Camisa Ecológica Blanca',
                price: 89000,
                category: 'camisas',
                description: 'Camisa confeccionada con algodón orgánico 100%. Perfecta para cualquier ocasión, cómoda y sostenible.',
                image: 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=400&h=400&fit=crop',
                stock: 15
            },
            {
                id: 2,
                name: 'Pantalón Denim Reciclado',
                price: 125000,
                category: 'pantalones',
                description: 'Pantalón jeans elaborado con denim reciclado. Estilo clásico con conciencia ambiental.',
                image: 'https://images.unsplash.com/photo-1541099649105-f69ad21f3246?w=400&h=400&fit=crop',
                stock: 8
            },
            {
                id: 3,
                name: 'Vestido Floral Sostenible',
                price: 95000,
                category: 'vestidos',
                description: 'Hermoso vestido con estampado floral, confeccionado con materiales sostenibles y tintes naturales.',
                image: 'https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?w=400&h=400&fit=crop',
                stock: 12
            },
            {
                id: 4,
                name: 'Bolso de Tela Reciclada',
                price: 45000,
                category: 'accesorios',
                description: 'Bolso espacioso hecho con telas recicladas. Ideal para el día a día con estilo responsable.',
                image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=400&h=400&fit=crop',
                stock: 20
            },
            {
                id: 5,
                name: 'Chaqueta de Algodón Orgánico',
                price: 145000,
                category: 'camisas',
                description: 'Chaqueta ligera y versátil de algodón orgánico. Perfecta para las tardes frescas.',
                image: 'https://images.unsplash.com/photo-1551028719-00167b16eac5?w=400&h=400&fit=crop',
                stock: 6
            },
            {
                id: 6,
                name: 'Falda Midi Bambú',
                price: 78000,
                category: 'vestidos',
                description: 'Falda midi confeccionada con fibra de bambú. Suave, cómoda y completamente sostenible.',
                image: 'https://images.unsplash.com/photo-1509631179647-0177331693ae?w=400&h=400&fit=crop',
                stock: 10
            },
            {
                id: 7,
                name: 'Collar Artesanal',
                price: 35000,
                category: 'accesorios',
                description: 'Collar único hecho a mano con materiales naturales. Cada pieza es única y especial.',
                image: 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=400&h=400&fit=crop',
                stock: 25
            },
            {
                id: 8,
                name: 'Pantalón Lino Natural',
                price: 98000,
                category: 'pantalones',
                description: 'Pantalón de lino 100% natural. Fresco, elegante y perfecto para climas cálidos.',
                image: 'https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?w=400&h=400&fit=crop',
                stock: 14
            }
        ];
    }

    renderProducts() {
        const grid = document.getElementById('products-grid');
        const filteredProducts = this.currentCategory === 'all' 
            ? this.products 
            : this.products.filter(p => p.category === this.currentCategory);

        grid.innerHTML = filteredProducts.map(product => `
            <div class="product-card" onclick="ecommerce.openProductModal(${product.id})">
                <img src="${product.image}" alt="${product.name}" class="product-image">
                <div class="product-info">
                    <h3 class="product-name">${product.name}</h3>
                    <p class="product-price">$${product.price.toLocaleString()}</p>
                    <p class="product-description">${product.description}</p>
                    <button class="add-to-cart" onclick="event.stopPropagation(); ecommerce.addToCart(${product.id})">
                        Agregar al Carrito
                    </button>
                </div>
            </div>
        `).join('');
    }

    filterProducts(category) {
        this.currentCategory = category;
        
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        
        document.querySelector(`[data-category="${category}"]`).classList.add('active');
        
        this.renderProducts();
    }

    openProductModal(productId) {
        this.currentProduct = this.products.find(p => p.id === productId);
        if (!this.currentProduct) return;

        document.getElementById('modal-product-image').src = this.currentProduct.image;
        document.getElementById('modal-product-name').textContent = this.currentProduct.name;
        document.getElementById('modal-product-price').textContent = this.currentProduct.price.toLocaleString();
        document.getElementById('modal-product-description').textContent = this.currentProduct.description;
        document.getElementById('modal-quantity').textContent = '1';

        document.getElementById('product-modal').classList.add('active');
        document.getElementById('overlay').classList.add('active');
        document.body.style.overflow = 'hidden';
    }

    closeProductModal() {
        document.getElementById('product-modal').classList.remove('active');
        document.getElementById('overlay').classList.remove('active');
        document.body.style.overflow = 'auto';
        this.currentProduct = null;
    }

    adjustModalQuantity(change) {
        const quantityEl = document.getElementById('modal-quantity');
        let quantity = parseInt(quantityEl.textContent) + change;
        
        if (quantity < 1) quantity = 1;
        if (quantity > this.currentProduct.stock) quantity = this.currentProduct.stock;
        
        quantityEl.textContent = quantity;
    }

    addToCartFromModal() {
        if (!this.currentProduct) return;

        const size = document.getElementById('modal-size').value;
        const quantity = parseInt(document.getElementById('modal-quantity').textContent);

        this.addToCart(this.currentProduct.id, quantity, size);
        this.closeProductModal();
    }

    addToCart(productId, quantity = 1, size = 'M') {
        const product = this.products.find(p => p.id === productId);
        if (!product) return;

        const existingItem = this.cart.find(item => 
            item.id === productId && item.size === size
        );

        if (existingItem) {
            existingItem.quantity += quantity;
        } else {
            this.cart.push({
                id: productId,
                name: product.name,
                price: product.price,
                image: product.image,
                quantity: quantity,
                size: size
            });
        }

        this.updateCartUI();
        this.saveCart();
        this.showCartAnimation();
    }

    updateCartUI() {
        const cartCount = document.getElementById('cart-count');
        const cartItems = document.getElementById('cart-items');
        const cartTotal = document.getElementById('cart-total');
        const checkoutBtn = document.getElementById('checkout-btn');

        const totalItems = this.cart.reduce((sum, item) => sum + item.quantity, 0);
        const totalPrice = this.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

        cartCount.textContent = totalItems;
        cartTotal.textContent = totalPrice.toLocaleString();

        if (this.cart.length === 0) {
            cartItems.innerHTML = '<p style="text-align: center; color: #666; padding: 2rem;">Tu carrito está vacío</p>';
            checkoutBtn.disabled = true;
        } else {
            checkoutBtn.disabled = false;
            cartItems.innerHTML = this.cart.map(item => `
                <div class="cart-item">
                    <img src="${item.image}" alt="${item.name}" class="cart-item-image">
                    <div class="cart-item-info">
                        <div class="cart-item-name">${item.name}</div>
                        <div class="cart-item-details">Talla: ${item.size}</div>
                        <div class="cart-item-price">$${item.price.toLocaleString()}</div>
                        <div class="cart-item-controls">
                            <button class="qty-btn" onclick="ecommerce.updateCartQuantity(${item.id}, '${item.size}', -1)">-</button>
                            <span>${item.quantity}</span>
                            <button class="qty-btn" onclick="ecommerce.updateCartQuantity(${item.id}, '${item.size}', 1)">+</button>
                            <button class="remove-item" onclick="ecommerce.removeFromCart(${item.id}, '${item.size}')">Eliminar</button>
                        </div>
                    </div>
                </div>
            `).join('');
        }
    }

    updateCartQuantity(productId, size, change) {
        const item = this.cart.find(item => item.id === productId && item.size === size);
        if (!item) return;

        item.quantity += change;
        
        if (item.quantity <= 0) {
            this.removeFromCart(productId, size);
        } else {
            this.updateCartUI();
            this.saveCart();
        }
    }

    removeFromCart(productId, size) {
        this.cart = this.cart.filter(item => !(item.id === productId && item.size === size));
        this.updateCartUI();
        this.saveCart();
    }

    toggleCart() {
        const cartSidebar = document.getElementById('cart-sidebar');
        const overlay = document.getElementById('overlay');
        
        cartSidebar.classList.toggle('open');
        overlay.classList.toggle('active');
        
        if (cartSidebar.classList.contains('open')) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = 'auto';
        }
    }

    closeCart() {
        document.getElementById('cart-sidebar').classList.remove('open');
        document.getElementById('overlay').classList.remove('active');
        document.body.style.overflow = 'auto';
    }

    openCheckout() {
        if (this.cart.length === 0) return;

        this.closeCart();
        
        const checkoutItems = document.getElementById('checkout-items');
        const checkoutTotal = document.getElementById('checkout-total');
        
        const totalPrice = this.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        
        checkoutItems.innerHTML = this.cart.map(item => `
            <div class="summary-item">
                <span>${item.name} (${item.size}) x${item.quantity}</span>
                <span>$${(item.price * item.quantity).toLocaleString()}</span>
            </div>
        `).join('');
        
        checkoutTotal.textContent = totalPrice.toLocaleString();
        
        document.getElementById('checkout-modal').classList.add('active');
        document.getElementById('overlay').classList.add('active');
        document.body.style.overflow = 'hidden';
    }

    closeCheckout() {
        document.getElementById('checkout-modal').classList.remove('active');
        document.getElementById('overlay').classList.remove('active');
        document.body.style.overflow = 'auto';
    }

    closeAllModals() {
        this.closeCart();
        this.closeProductModal();
        this.closeCheckout();
    }

    async processOrder(e) {
        e.preventDefault();
        
        const form = e.target;
        const formData = new FormData(form);
        
        const orderData = {
            items: this.cart,
            total: this.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0),
            customer: {
                name: formData.get('name') || form.querySelector('input[type="text"]').value,
                email: formData.get('email') || form.querySelector('input[type="email"]').value,
                phone: formData.get('phone') || form.querySelector('input[type="tel"]').value,
                address: formData.get('address') || form.querySelectorAll('input[type="text"]')[1].value,
                city: formData.get('city') || form.querySelectorAll('input[type="text"]')[2].value,
                zipCode: formData.get('zipCode') || form.querySelectorAll('input[type="text"]')[3].value
            },
            paymentMethod: form.querySelector('select').value,
            date: new Date().toISOString()
        };

        try {
            const placeOrderBtn = document.getElementById('place-order-btn') || form.querySelector('button[type="submit"]');
            placeOrderBtn.textContent = 'Procesando...';
            placeOrderBtn.disabled = true;

            await this.submitOrderToSupabase(orderData);
            
            this.showSuccessMessage('¡Pedido realizado exitosamente! Te contactaremos pronto.');
            this.cart = [];
            this.updateCartUI();
            this.saveCart();
            this.closeCheckout();
            
        } catch (error) {
            console.error('Error processing order:', error);
            this.showSuccessMessage('Pedido recibido. Te contactaremos para confirmar los detalles.');
            this.cart = [];
            this.updateCartUI();
            this.saveCart();
            this.closeCheckout();
        }
    }

    async submitOrderToSupabase(orderData) {
        try {
            const response = await fetch(`${SUPABASE_URL}/rest/v1/orders`, {
                method: 'POST',
                headers: {
                    'apikey': SUPABASE_ANON_KEY,
                    'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
                    'Content-Type': 'application/json',
                    'Prefer': 'return=minimal'
                },
                body: JSON.stringify(orderData)
            });

            if (!response.ok) {
                throw new Error('Failed to submit order');
            }
            
            return response;
        } catch (error) {
            throw error;
        }
    }

    showSuccessMessage(message) {
        const successDiv = document.createElement('div');
        successDiv.className = 'success-message show';
        successDiv.textContent = message;
        
        document.body.appendChild(successDiv);
        
        setTimeout(() => {
            successDiv.remove();
        }, 5000);
    }

    showCartAnimation() {
        const cartIcon = document.getElementById('cart-btn');
        cartIcon.classList.add('cart-animation');
        
        setTimeout(() => {
            cartIcon.classList.remove('cart-animation');
        }, 600);
    }

    submitContact(e) {
        e.preventDefault();
        
        const form = e.target;
        const formData = new FormData(form);
        
        const contactData = {
            name: formData.get('name') || form.querySelector('input[type="text"]').value,
            email: formData.get('email') || form.querySelector('input[type="email"]').value,
            message: formData.get('message') || form.querySelector('textarea').value,
            date: new Date().toISOString()
        };

        this.submitContactToSupabase(contactData);
        
        this.showSuccessMessage('¡Mensaje enviado exitosamente! Te responderemos pronto.');
        form.reset();
    }

    async submitContactToSupabase(contactData) {
        try {
            await fetch(`${SUPABASE_URL}/rest/v1/contacts`, {
                method: 'POST',
                headers: {
                    'apikey': SUPABASE_ANON_KEY,
                    'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
                    'Content-Type': 'application/json',
                    'Prefer': 'return=minimal'
                },
                body: JSON.stringify(contactData)
            });
        } catch (error) {
            console.log('Contact form submitted locally');
        }
    }

    saveCart() {
        localStorage.setItem('cart', JSON.stringify(this.cart));
    }

    updateNavbar() {
        const navbar = document.querySelector('.navbar');
        if (window.scrollY > 100) {
            navbar.style.background = 'rgba(255, 255, 255, 0.98)';
            navbar.style.boxShadow = '0 2px 20px rgba(0,0,0,0.15)';
        } else {
            navbar.style.background = 'rgba(255, 255, 255, 0.95)';
            navbar.style.boxShadow = '0 2px 20px rgba(0,0,0,0.1)';
        }
    }

    initializeMobileMenu() {
        const hamburger = document.querySelector('.hamburger');
        const navMenu = document.querySelector('.nav-menu');

        hamburger.addEventListener('click', () => {
            hamburger.classList.toggle('active');
            navMenu.classList.toggle('active');
        });

        document.querySelectorAll('.nav-menu a').forEach(link => {
            link.addEventListener('click', () => {
                hamburger.classList.remove('active');
                navMenu.classList.remove('active');
            });
        });
    }
}

function scrollToSection(sectionId) {
    const element = document.getElementById(sectionId);
    if (element) {
        const offsetTop = element.offsetTop - 80;
        window.scrollTo({
            top: offsetTop,
            behavior: 'smooth'
        });
    }
}

document.addEventListener('DOMContentLoaded', () => {
    window.ecommerce = new EcommerceApp();
});

document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            const offsetTop = target.offsetTop - 80;
            window.scrollTo({
                top: offsetTop,
                behavior: 'smooth'
            });
        }
    });
});

window.addEventListener('load', () => {
    const elements = document.querySelectorAll('.hero-content h1, .hero-content p, .cta-btn, .hero-image');
    elements.forEach((el, index) => {
        setTimeout(() => {
            el.style.opacity = '1';
            el.style.transform = 'translateY(0)';
        }, index * 300);
    });
});

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
        }
    });
}, {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
});

document.addEventListener('DOMContentLoaded', () => {
    const animatedElements = document.querySelectorAll('.product-card, .feature, .contact-item');
    animatedElements.forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(30px)';
        el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(el);
    });
});

if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js')
            .then((registration) => {
                console.log('SW registered: ', registration);
            })
            .catch((registrationError) => {
                console.log('SW registration failed: ', registrationError);
            });
    });
}