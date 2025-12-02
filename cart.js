// Utility function to safely encode SVG with emojis
function encodeToBase64(str) {
    return btoa(unescape(encodeURIComponent(str)));
}

// Generate product image with emoji
function generateProductImage(text, emoji = "📦", size = 100) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}"><rect fill="#f0f0f0" width="${size}" height="${size}"/><text x="50%" y="50%" font-size="${Math.floor(size/2)}" text-anchor="middle" dominant-baseline="middle">${emoji}</text></svg>`;
    return `data:image/svg+xml;base64,${encodeToBase64(svg)}`;
}

const SHIPPING_COST = 10;
const TAX_RATE = 0.08;

// Initialize cart page
document.addEventListener("DOMContentLoaded", () => {
    console.log("Cart page loaded");
    loadCart();
    setupEventListeners();
});

// Load cart from localStorage
function loadCart() {
    const cart = getCart();
    console.log("Loading cart, items:", cart.length);
    displayCartItems(cart);
    updateCartSummary(cart);
}

// Get cart from localStorage
function getCart() {
    const cart = localStorage.getItem("cart");
    console.log("Raw cart from storage:", cart);
    return cart ? JSON.parse(cart) : [];
}

// Display cart items
function displayCartItems(cart) {
    const cartItemsContainer = document.getElementById("cartItems");
    const emptyCart = document.getElementById("emptyCart");

    console.log("Display cart items called with:", cart.length, "items");

    if (cart.length === 0) {
        cartItemsContainer.style.display = "none";
        emptyCart.style.display = "block";
        console.log("Cart is empty");
        return;
    }

    cartItemsContainer.style.display = "flex";
    emptyCart.style.display = "none";
    cartItemsContainer.innerHTML = "";

    cart.forEach((item, index) => {
        console.log("Creating cart item:", item.name);
        const cartItemElement = createCartItemElement(item, index);
        cartItemsContainer.appendChild(cartItemElement);
    });
}

// Create cart item element
function createCartItemElement(item, index) {
    const div = document.createElement("div");
    div.className = "cart-item";
    div.id = `cart-item-${index}`;
    const subtotal = item.price * item.quantity;
    const imageUrl = item.image || generateProductImage(item.name, "📦", 100);

    div.innerHTML = `
        <img src="${imageUrl}" alt="${item.name}" class="cart-item-image">
        
        <div class="cart-item-details">
            <div class="cart-item-name">${item.name}</div>
            <div class="cart-item-price">$${item.price.toFixed(2)}</div>
        </div>

        <div class="cart-item-actions">
            <div class="quantity-control">
                <button class="qty-btn-small decrease-qty" data-index="${index}">-</button>
                <div class="qty-display" id="qty-${index}">${item.quantity}</div>
                <button class="qty-btn-small increase-qty" data-index="${index}">+</button>
            </div>
            <div class="cart-item-subtotal" id="subtotal-${index}">$${subtotal.toFixed(2)}</div>
            <button class="remove-btn remove-item" data-index="${index}">Remove</button>
        </div>
    `;

    return div;
}

// Increase quantity
function increaseQuantity(index) {
    const cart = getCart();
    if (cart[index]) {
        cart[index].quantity++;
        saveCart(cart);
        loadCart();
    }
}

// Decrease quantity
function decreaseQuantity(index) {
    const cart = getCart();
    if (cart[index]) {
        if (cart[index].quantity > 1) {
            cart[index].quantity--;
            saveCart(cart);
            loadCart();
        } else {
            removeFromCart(index);
        }
    }
}

// Remove from cart
function removeFromCart(index) {
    const cart = getCart();
    const itemElement = document.getElementById(`cart-item-${index}`);
    if (itemElement) {
        itemElement.style.opacity = "0";
        itemElement.style.transition = "opacity 0.3s ease";
        setTimeout(() => {
            cart.splice(index, 1);
            saveCart(cart);
            loadCart();
        }, 300);
    } else {
        cart.splice(index, 1);
        saveCart(cart);
        loadCart();
    }
}

// Update cart summary
function updateCartSummary(cart) {
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const shipping = cart.length > 0 ? SHIPPING_COST : 0;
    const tax = subtotal * TAX_RATE;
    const total = subtotal + shipping + tax;

    document.getElementById("subtotal").textContent = "$" + subtotal.toFixed(2);
    document.getElementById("shipping").textContent = "$" + shipping.toFixed(2);
    document.getElementById("tax").textContent = "$" + tax.toFixed(2);
    document.getElementById("total").textContent = "$" + total.toFixed(2);

    // Enable/disable checkout button
    const checkoutBtn = document.getElementById("checkoutBtn");
    checkoutBtn.disabled = cart.length === 0;
}

// Setup event listeners
function setupEventListeners() {
    const checkoutBtn = document.getElementById("checkoutBtn");
    if (checkoutBtn) {
        checkoutBtn.addEventListener("click", () => {
            const cart = getCart();
            if (cart.length > 0) {
                window.location.href = "checkout.html";
            }
        });
    }

    // Event delegation for quantity buttons
    document.addEventListener("click", (e) => {
        if (e.target.classList.contains("increase-qty")) {
            const index = parseInt(e.target.dataset.index);
            increaseQuantity(index);
        } else if (e.target.classList.contains("decrease-qty")) {
            const index = parseInt(e.target.dataset.index);
            decreaseQuantity(index);
        } else if (e.target.classList.contains("remove-item")) {
            const index = parseInt(e.target.dataset.index);
            removeFromCart(index);
        }
    });
}

// Create order from cart
function createOrder(cart) {
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const shipping = SHIPPING_COST;
    const tax = subtotal * TAX_RATE;
    const totalAmount = subtotal + shipping + tax;

    const order = {
        id: generateOrderId(),
        date: new Date().toISOString(),
        items: cart,
        subtotal: subtotal,
        shippingCost: shipping,
        tax: tax,
        totalAmount: totalAmount,
        status: 'pending',
        customerEmail: prompt("Enter your email for the order:") || "no-email@example.com",
        customerPhone: prompt("Enter your phone number:") || "N/A",
        customerAddress: prompt("Enter your delivery address:") || "N/A"
    };

    // Save order
    const orders = JSON.parse(localStorage.getItem("orders")) || [];
    orders.push(order);
    localStorage.setItem("orders", JSON.stringify(orders));

    alert("Thank you for your purchase! Order ID: #" + order.id);
    
    // Clear cart
    localStorage.setItem("cart", JSON.stringify([]));
    loadCart();
}

// Generate unique order ID
function generateOrderId() {
    return Math.floor(Math.random() * 100000) + 1000;
}

// Save cart to localStorage
function saveCart(cart) {
    localStorage.setItem("cart", JSON.stringify(cart));
}
