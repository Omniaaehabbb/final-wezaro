const products = [
    {
        id: 1,
        name: "Organic Gala",
        category: "fruits",
        price: 24.99,
        unit: "20kg box",
        description: "Crisp and sweet organic gala apples, perfect for",
        warehouse: "City Central Warehouse",
        distance: "5 miles away",
        proximityRange: "0-10",
        image: "assets/images/apple.jpg"
    },
    {
        id: 2,
        name: "Farm Fresh Milk",
        category: "dairy",
        price: 3.75,
        unit: "Gallon",
        description: "Pasteurized, homogenized 2% fat",
        warehouse: "Northern Dairy Hub",
        distance: "15 miles away",
        proximityRange: "10-50",
        image: "assets/images/milk.jpg"
    },
    {
        id: 3,
        name: "Artisan Whole",
        category: "bakery",
        price: 4.50,
        unit: "loaf",
        description: "Hand-baked whole wheat bread with a",
        warehouse: "Downtown Bakery Supply",
        distance: "2 miles away",
        proximityRange: "0-10",
        image: "assets/images/bread.jpg"
    },
    {
        id: 4,
        name: "Premium Arabica",
        category: "beverages",
        price: 12.99,
        unit: "lb",
        description: "Roasted Arabica coffee beans, rich in flavor with",
        warehouse: "Global Bean Importers",
        distance: "8 miles away",
        proximityRange: "0-10",
        image: "assets/images/coffee.jpg"
    },
    {
        id: 5,
        name: "Extra Virgin Olive",
        category: "packaged",
        price: 18.00,
        unit: "Liter",
        description: "Cold-pressed extra virgin olive oil from",
        warehouse: "Mediterranean Imports",
        distance: "20 miles away",
        proximityRange: "10-50",
        image: "assets/images/olive_oil.jpg"
    },
    {
        id: 6,
        name: "Diced Tomatoes",
        category: "fruits",
        price: 28.50,
        unit: "Case of 12",
        description: "High-quality diced tomatoes, perfect for",
        warehouse: "Farm Fresh Canneries",
        distance: "30 miles away",
        proximityRange: "50+",
        image: "assets/images/tomatoes.jpg"
    },
    {
        id: 7,
        name: "Eco-Friendly",
        category: "packaged",
        price: 35.00,
        unit: "Case of 24",
        description: "Highly absorbent and durable paper towels,",
        warehouse: "Green Supply Co.",
        distance: "10 miles away",
        proximityRange: "10-50",
        image: "assets/images/paper_towels.jpg"
    },
    {
        id: 8,
        name: "Multi-Surface",
        category: "packaged",
        price: 9.25,
        unit: "Bottle",
        description: "Effective multi-surface cleaner for all",
        warehouse: "Sanitation Solutions",
        distance: "7 miles away",
        proximityRange: "0-10",
        image: "assets/images/cleaner.jpg"
    },
    {
        id: 9,
        name: "Premium Jasmine",
        category: "packaged",
        price: 45.00,
        unit: "25lb bag",
        description: "Fragrant and fluffy jasmine rice, ideal for a",
        warehouse: "Asian Foods Importer",
        distance: "12 miles away",
        proximityRange: "10-50",
        image: "assets/images/rice.jpg"
    },
    {
        id: 10,
        name: "Industrial",
        category: "packaged",
        price: 15.50,
        unit: "Gallon",
        description: "Heavy-duty dishwashing liquid, cuts",
        warehouse: "Cleaning Chemical Corp",
        distance: "6 miles away",
        proximityRange: "0-10",
        image: "assets/images/dishwashing_liquid.jpg"
    },
    {
        id: 11,
        name: "Granulated Sugar",
        category: "packaged",
        price: 32.00,
        unit: "50lb bag",
        description: "Fine granulated white sugar, perfect for baking",
        warehouse: "Sweetener Supply Co.",
        distance: "18 miles away",
        proximityRange: "10-50",
        image: "assets/images/sugar.jpg"
    },
    {
        id: 12,
        name: "Durum Wheat",
        category: "packaged",
        price: 2.99,
        unit: "lb",
        description: "Premium durum wheat pasta, maintains al",
        warehouse: "Italian Deli Wholesalers",
        distance: "4 miles away",
        proximityRange: "0-10",
        image: "assets/images/pasta.jpg"
    }
];

let cart = [];
let filteredProducts = [...products];

// ============ SIDEBAR FUNCTIONS ============
function toggleSidebar() {
    const sidebar = document.getElementById('sidebar');
    const overlay = document.getElementById('sidebarOverlay');
    const hamburger = document.getElementById('hamburgerMenu');
    
    sidebar.classList.toggle('show');
    overlay.classList.toggle('show');
    hamburger.classList.toggle('active');
}

function closeSidebar() {
    const sidebar = document.getElementById('sidebar');
    const overlay = document.getElementById('sidebarOverlay');
    const hamburger = document.getElementById('hamburgerMenu');
    
    sidebar.classList.remove('show');
    overlay.classList.remove('show');
    hamburger.classList.remove('active');
}

// ============ FILTER FUNCTIONS ============
function getSelectedFilters() {
    // Get selected categories
    const categories = Array.from(document.querySelectorAll('.filter-option input[type="checkbox"]:checked'))
        .filter(cb => cb.id.startsWith('cat-'))
        .map(cb => cb.value);
    
    // Get selected proximity ranges
    const proximityRanges = Array.from(document.querySelectorAll('.filter-option input[type="checkbox"]:checked'))
        .filter(cb => cb.id.startsWith('proximity-'))
        .map(cb => cb.value);
    
    // Get selected price ranges
    const priceRanges = Array.from(document.querySelectorAll('.filter-option input[type="checkbox"]:checked'))
        .filter(cb => cb.id.startsWith('price-'))
        .map(cb => cb.value);
    
    // Get search term
    const searchTerm = document.getElementById('searchInput').value.toLowerCase();
    
    return { categories, proximityRanges, priceRanges, searchTerm };
}

function filterProducts() {
    const filters = getSelectedFilters();
    const { categories, proximityRanges, priceRanges, searchTerm } = filters;
    
    filteredProducts = products.filter(product => {
        // Search filter
        const matchSearch = product.name.toLowerCase().includes(searchTerm) ||
                           product.description.toLowerCase().includes(searchTerm) ||
                           product.warehouse.toLowerCase().includes(searchTerm);
        
        // Category filter
        const matchCategory = categories.length === 0 || categories.includes(product.category);
        
        // Proximity filter
        const matchProximity = proximityRanges.length === 0 || proximityRanges.includes(product.proximityRange);
        
        // Price filter
        let matchPrice = true;
        if (priceRanges.length > 0) {
            matchPrice = priceRanges.some(range => {
                if (range === '0-10') return product.price >= 0 && product.price <= 10;
                if (range === '10-25') return product.price > 10 && product.price <= 25;
                if (range === '25-50') return product.price > 25 && product.price <= 50;
                if (range === '50+') return product.price > 50;
                return false;
            });
        }
        
        return matchSearch && matchCategory && matchProximity && matchPrice;
    });
    
    renderProducts();
}

// ============ SORT FUNCTIONS ============
function sortProducts() {
    const sortValue = document.getElementById('sortSelect').value;
    
    if (sortValue === 'price-low') {
        filteredProducts.sort((a, b) => a.price - b.price);
    } else if (sortValue === 'price-high') {
        filteredProducts.sort((a, b) => b.price - a.price);
    } else if (sortValue === 'newest') {
        filteredProducts.sort((a, b) => b.id - a.id);
    } else {
        filteredProducts.sort((a, b) => a.id - b.id);
    }
    
    renderProducts();
}

// ============ PRODUCT RENDERING ============
function renderProducts() {
    const grid = document.getElementById('productsGrid');
    
    if (filteredProducts.length === 0) {
        grid.innerHTML = '<div class="no-products">No products match your search</div>';
        return;
    }

    grid.innerHTML = filteredProducts.map(product => {
        const inCart = cart.some(item => item.id === product.id);
        return `
            <div class="product-card">
                <div class="product-image">
                    <img src="${product.image}" alt="${product.name}">
                </div>
                <div class="product-info">
                    <div class="product-name">${product.name}</div>
                    <div class="product-description">${product.description}</div>
                    <div class="product-price">$${product.price.toFixed(2)} / ${product.unit}</div>
                    <div class="warehouse-info">${product.warehouse}</div>
                    <div class="distance">${product.distance}</div>
                    <button class="add-to-cart-btn ${inCart ? 'in-cart' : ''}" 
                            onclick="toggleCart(${product.id})">
                        ${inCart ? 'Remove from Cart' : 'Add to Cart'}
                    </button>
                </div>
            </div>
        `;
    }).join('');
}

// ============ CART FUNCTIONS ============
function toggleCart(productId) {
    const product = products.find(p => p.id === productId);
    const cartIndex = cart.findIndex(item => item.id === productId);
    
    if (cartIndex > -1) {
        cart.splice(cartIndex, 1);
    } else {
        cart.push({...product});
    }
    
    updateCartCount();
    renderProducts();
}

function updateCartCount() {
    const count = cart.length;
    document.getElementById('cartCount').textContent = count;
}

function openCart() {
    document.getElementById('cartModal').classList.add('show');
    renderCart();
}

function closeCart() {
    document.getElementById('cartModal').classList.remove('show');
}

function renderCart() {
    const cartItems = document.getElementById('cartItems');
    const cartSummary = document.getElementById('cartSummary');
    
    if (cart.length === 0) {
        cartItems.innerHTML = '<div class="empty-cart">Your cart is empty</div>';
        cartSummary.innerHTML = '';
        return;
    }
    
    const total = cart.reduce((sum, item) => sum + item.price, 0);
    
    cartItems.innerHTML = cart.map((item) => `
        <div class="cart-item">
            <div class="cart-item-image">
                <img src="${item.image}" alt="${item.name}" style="width: 100%; height: 100%; object-fit: cover;">
            </div>
            <div class="cart-item-info">
                <div class="cart-item-name">${item.name}</div>
                <div class="cart-item-price">$${item.price.toFixed(2)}</div>
            </div>
            <button class="cart-item-remove" onclick="removeFromCart(${item.id})">Remove</button>
        </div>
    `).join('');
    
    cartSummary.innerHTML = `
        <div class="cart-total">
            Total: $${total.toFixed(2)}
        </div>
        <a href="cart_product.html"><button class="checkout-btn">Proceed to Checkout</button></a>
    `;
}

function removeFromCart(productId) {
    cart = cart.filter(item => item.id !== productId);
    updateCartCount();
    renderCart();
    renderProducts();
}

// ============ INITIALIZATION ============
document.addEventListener('DOMContentLoaded', function() {
    renderProducts();
    
    // Search input listener
    document.getElementById('searchInput').addEventListener('input', filterProducts);
    
    // Sort select listener
    document.getElementById('sortSelect').addEventListener('change', sortProducts);
    
    // All filter checkboxes
    document.querySelectorAll('.filter-option input[type="checkbox"]').forEach(checkbox => {
        checkbox.addEventListener('change', filterProducts);
    });
    
    // Modal click outside
    document.getElementById('cartModal').addEventListener('click', function(e) {
        if (e.target === this) {
            closeCart();
        }
    });
});