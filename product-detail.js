// Utility function to safely encode SVG with emojis
function encodeToBase64(str) {
    return btoa(unescape(encodeURIComponent(str)));
}

// Generate product image with emoji
function generateProductImage(text, emoji, size = 500) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}"><rect fill="#f0f0f0" width="${size}" height="${size}"/><text x="50%" y="40%" font-size="100" text-anchor="middle" dominant-baseline="middle">${emoji}</text><text x="50%" y="75%" font-size="20" text-anchor="middle" fill="#666">${text}</text></svg>`;
    return `data:image/svg+xml;base64,${encodeToBase64(svg)}`;
}

// Default products
const defaultProducts = [
    { id: 1, name: "Wireless Headphones", category: "electronics", price: 79.99, image: generateProductImage("Wireless Headphones", "🎧"), description: "Premium wireless headphones with noise cancellation, 30-hour battery life, and premium sound quality.", specs: ["Noise Cancellation", "30-hour Battery", "Bluetooth 5.0", "Premium Audio"] },
    { id: 2, name: "USB-C Cable", category: "electronics", price: 12.99, image: generateProductImage("USB-C Cable", "🔌"), description: "Durable USB-C charging cable with fast data transfer. Perfect for all your devices.", specs: ["2 Meter Length", "Fast Charging", "Durable Design", "Universal Compatibility"] },
    { id: 3, name: "T-Shirt", category: "clothing", price: 24.99, image: generateProductImage("T-Shirt", "👕"), description: "Comfortable 100% cotton t-shirt, perfect for everyday wear.", specs: ["100% Cotton", "Available in Multiple Colors", "Machine Washable", "Comfortable Fit"] },
    { id: 4, name: "Jeans", category: "clothing", price: 49.99, image: generateProductImage("Jeans", "👖"), description: "Classic blue jeans with perfect fit and durability.", specs: ["Premium Denim", "Classic Design", "Comfortable Fit", "Long-lasting"] },
    { id: 5, name: "JavaScript Guide", category: "books", price: 34.99, image: generateProductImage("JavaScript Guide", "📖"), description: "Comprehensive guide to mastering JavaScript programming.", specs: ["500+ Pages", "Beginner to Advanced", "Practical Examples", "Updated Content"] },
    { id: 6, name: "Web Design Book", category: "books", price: 29.99, image: generateProductImage("Web Design Book", "📚"), description: "Learn web design principles and modern techniques.", specs: ["Illustrated", "Best Practices", "Project-based", "Professional Tips"] },
    { id: 7, name: "Plant Pot", category: "home", price: 19.99, image: generateProductImage("Plant Pot", "🪴"), description: "Beautiful ceramic plant pot with drainage hole.", specs: ["Ceramic Material", "Drainage Hole", "8 inch Diameter", "Easy to Clean"] },
    { id: 8, name: "Desk Lamp", category: "home", price: 44.99, image: generateProductImage("Desk Lamp", "💡"), description: "Modern LED desk lamp with adjustable brightness.", specs: ["LED Technology", "Adjustable Brightness", "Touch Control", "Eye Care"] },
    { id: 9, name: "Smartphone", category: "electronics", price: 599.99, image: generateProductImage("Smartphone", "📱"), description: "Latest smartphone with advanced features and high performance.", specs: ["6.5 inch Display", "128GB Storage", "48MP Camera", "5G Ready"] },
    { id: 10, name: "Jacket", category: "clothing", price: 89.99, image: generateProductImage("Jacket", "🧥"), description: "Stylish and warm jacket for all seasons.", specs: ["Water-resistant", "Multiple Pockets", "Premium Fabric", "Comfortable Fit"] },
];

// Get product ID from URL
function getProductIdFromUrl() {
    const params = new URLSearchParams(window.location.search);
    return parseInt(params.get('id')) || 1;
}

// Get all products (including admin added ones)
function getAllProducts() {
    const adminProducts = JSON.parse(localStorage.getItem("adminProducts")) || [];
    const allProducts = [...defaultProducts, ...adminProducts];
    console.log("All products in detail page:", allProducts);
    return allProducts;
}

// Ensure product has a valid image
function ensureProductImage(product) {
    if (!product.image || product.image.trim() === "") {
        product.image = generateProductImage(product.name, "📦", 500);
    }
    return product;
}

// Initialize page
document.addEventListener("DOMContentLoaded", () => {
    const productId = getProductIdFromUrl();
    console.log("Looking for product ID:", productId);
    
    const allProducts = getAllProducts();
    const product = allProducts.find(p => p.id === productId);

    console.log("Found product:", product);

    if (product) {
        loadProductDetail(product);
    } else {
        document.body.innerHTML = "<div style='padding: 40px; text-align: center;'><h1>Product not found</h1><p>Sorry, the product you're looking for doesn't exist.</p><a href='index.html' style='color: #007bff; text-decoration: none;'>← Back to Products</a></div>";
    }

    setupEventListeners();
});

// Load product detail
function loadProductDetail(product) {
    const imageUrl = product.image || generateProductImage(product.name, "📦", 500);
    
    document.getElementById("detailImage").src = imageUrl;
    document.getElementById("detailImage").alt = product.name;
    
    document.getElementById("detailName").textContent = product.name;
    document.getElementById("detailPrice").textContent = "$" + product.price.toFixed(2);
    document.getElementById("detailDescription").textContent = product.description || "No description available";

    const specsList = document.getElementById("detailSpecs");
    specsList.innerHTML = "";
    if (product.specs && product.specs.length > 0) {
        product.specs.forEach(spec => {
            const li = document.createElement("li");
            li.textContent = spec;
            specsList.appendChild(li);
        });
    } else {
        specsList.innerHTML = "<li>No specifications available</li>";
    }
}

// Setup event listeners
function setupEventListeners() {
    const quantityInput = document.getElementById("quantity");
    const decreaseBtn = document.getElementById("decreaseQty");
    const increaseBtn = document.getElementById("increaseQty");
    const addToCartBtn = document.getElementById("addToCartBtn");

    // Quantity controls
    if (decreaseBtn) {
        decreaseBtn.addEventListener("click", () => {
            if (quantityInput.value > 1) {
                quantityInput.value = parseInt(quantityInput.value) - 1;
            }
        });
    }

    if (increaseBtn) {
        increaseBtn.addEventListener("click", () => {
            quantityInput.value = parseInt(quantityInput.value) + 1;
        });
    }

    // Add to cart
    if (addToCartBtn) {
        addToCartBtn.addEventListener("click", () => {
            const quantity = parseInt(quantityInput.value);
            addToCart(quantity);
            showSuccessMessage();
        });
    }
}

// Add to cart function
function addToCart(quantity) {
    const productId = getProductIdFromUrl();
    const allProducts = getAllProducts();
    const product = allProducts.find(p => p.id === productId);

    console.log("Adding to cart - Product ID:", productId, "Product:", product);

    if (product) {
        let cart = JSON.parse(localStorage.getItem("cart")) || [];

        // Check if product already in cart
        const existingItem = cart.find(item => item.id === productId);

        if (existingItem) {
            existingItem.quantity += quantity;
            console.log("Updated existing cart item");
        } else {
            const cartItem = {
                id: product.id,
                name: product.name,
                price: product.price,
                image: product.image,
                quantity: quantity
            };
            cart.push(cartItem);
            console.log("Added new cart item:", cartItem);
        }

        localStorage.setItem("cart", JSON.stringify(cart));
        console.log("Cart saved to localStorage:", cart);
        
        // Update cart badge
        if (typeof updateCartBadge === 'function') {
            updateCartBadge();
        }
    } else {
        console.error("Product not found for ID:", productId);
    }
}

// Show success message
function showSuccessMessage() {
    const message = document.getElementById("successMessage");
    if (message) {
        message.classList.add("show");
        
        setTimeout(() => {
            message.classList.remove("show");
        }, 2000);
    }
}
