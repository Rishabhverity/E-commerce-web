// Utility function to safely encode SVG with emojis
function encodeToBase64(str) {
    return btoa(unescape(encodeURIComponent(str)));
}

// Generate product image with emoji
function generateProductImage(text, emoji) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="250" height="200"><rect fill="#f0f0f0" width="250" height="200"/><text x="50%" y="40%" font-size="60" text-anchor="middle" dominant-baseline="middle">${emoji}</text><text x="50%" y="75%" font-size="14" text-anchor="middle" fill="#666">${text}</text></svg>`;
    return `data:image/svg+xml;base64,${encodeToBase64(svg)}`;
}

// Sample product data with local SVG images
const products = [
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

let currentCategory = "all";
let allProductsData = [];
let isSearchActive = false;

// Get all products (including admin added ones)
function getAllProducts() {
    const adminProducts = JSON.parse(localStorage.getItem("adminProducts")) || [];
    // Combine default products with admin products and ensure all have images
    const combinedProducts = [...products, ...adminProducts];
    return combinedProducts.map(product => ensureProductImage(product));
}

// Ensure product has a valid image
function ensureProductImage(product) {
    if (!product.image || product.image.trim() === "") {
        product.image = generateProductImage(product.name, "📦");
    }
    return product;
}

// Initialize the page
document.addEventListener("DOMContentLoaded", () => {
    console.log("Page loaded, initializing products...");
    
    // Get all products
    allProductsData = getAllProducts();
    console.log("Total products:", allProductsData.length);
    console.log("Products:", allProductsData);
    
    // Display all products initially
    displayProducts(allProductsData);
    
    // Setup event listeners
    setupCategoryFilters();
    setupSearchFunctionality();
});

// Display products in the grid
function displayProducts(productsToDisplay) {
    const productGrid = document.getElementById("productGrid");
    
    if (!productGrid) {
        console.error("Product grid element not found");
        return;
    }
    
    console.log("Displaying products:", productsToDisplay.length);
    productGrid.innerHTML = "";

    if (productsToDisplay.length === 0) {
        productGrid.innerHTML = `
            <div class="no-results">
                <div class="no-results-icon">📦</div>
                <div class="no-results-text">No products found</div>
                <div class="no-results-hint">Try selecting a different category</div>
            </div>
        `;
        return;
    }

    productsToDisplay.forEach(product => {
        const card = createProductCard(product);
        productGrid.appendChild(card);
    });
}

// Create a product card element
function createProductCard(product) {
    const card = document.createElement("div");
    card.className = "product-card";
    const imageUrl = product.image || generateProductImage(product.name, "📦");
    
    card.innerHTML = `
        <img src="${imageUrl}" alt="${product.name}" class="product-image">
        <div class="product-info">
            <div class="product-category">${product.category}</div>
            <div class="product-name">${product.name}</div>
            <div class="product-price">$${product.price.toFixed(2)}</div>
        </div>
    `;

    card.addEventListener("click", () => {
        navigateToProduct(product.id);
    });

    return card;
}

// Setup search functionality
function setupSearchFunctionality() {
    const searchInput = document.getElementById("searchInput");
    
    if (!searchInput) {
        console.warn("Search input not found");
        return;
    }
    
    // Search on Enter key
    searchInput.addEventListener("keypress", (e) => {
        if (e.key === "Enter") {
            performSearch();
        }
    });

    // Real-time search as user types
    searchInput.addEventListener("input", (e) => {
        if (e.target.value.trim()) {
            performSearch();
        } else {
            clearSearch();
        }
    });
}

// Perform search
function performSearch() {
    const searchTerm = document.getElementById("searchInput").value.trim().toLowerCase();
    
    if (!searchTerm) {
        clearSearch();
        return;
    }

    isSearchActive = true;
    const searchResults = searchProducts(searchTerm);
    
    updateSearchInfo(searchResults.length, searchTerm);
    displaySearchResults(searchResults);
    showClearButton();
}

// Search products
function searchProducts(searchTerm) {
    return allProductsData.filter(product => {
        const name = product.name.toLowerCase();
        const category = product.category.toLowerCase();
        const price = product.price.toString();
        const description = (product.description || "").toLowerCase();

        return name.includes(searchTerm) ||
               category.includes(searchTerm) ||
               price.includes(searchTerm) ||
               description.includes(searchTerm);
    });
}

// Display search results
function displaySearchResults(results) {
    const productGrid = document.getElementById("productGrid");
    productGrid.innerHTML = "";

    if (results.length === 0) {
        productGrid.innerHTML = `
            <div class="no-results">
                <div class="no-results-icon">🔍</div>
                <div class="no-results-text">No products found</div>
                <div class="no-results-hint">Try searching with different keywords</div>
            </div>
        `;
        return;
    }

    results.forEach(product => {
        const card = createProductCard(product);
        productGrid.appendChild(card);
    });
}

// Update search info
function updateSearchInfo(count, searchTerm) {
    const searchResultsInfo = document.getElementById("searchResultsInfo");
    searchResultsInfo.textContent = `Found ${count} product${count !== 1 ? 's' : ''} for "${searchTerm}"`;
    searchResultsInfo.classList.add("show");
}

// Clear search
function clearSearch() {
    document.getElementById("searchInput").value = "";
    document.getElementById("searchResultsInfo").classList.remove("show");
    document.getElementById("clearSearchBtn").classList.remove("show");
    isSearchActive = false;
    
    // Restore category filter view
    const allProducts = getAllProducts();
    const filtered = currentCategory === "all" 
        ? allProducts
        : allProducts.filter(p => p.category === currentCategory);
    
    displayProducts(filtered);
}

// Show clear button
function showClearButton() {
    const clearBtn = document.getElementById("clearSearchBtn");
    if (clearBtn) {
        clearBtn.classList.add("show");
    }
}

// Setup category filter buttons
function setupCategoryFilters() {
    const categoryLinks = document.querySelectorAll(".category-link");
    
    categoryLinks.forEach(link => {
        link.addEventListener("click", (e) => {
            e.preventDefault();
            
            // Clear search when changing category
            if (isSearchActive) {
                clearSearch();
            }
            
            // Update active state
            document.querySelectorAll(".category-link").forEach(l => l.classList.remove("active"));
            link.classList.add("active");
            
            // Filter products
            currentCategory = link.dataset.category;
            const allProducts = getAllProducts();
            const filtered = currentCategory === "all" 
                ? allProducts
                : allProducts.filter(p => p.category === currentCategory);
            
            displayProducts(filtered);
        });
    });
}

// Navigate to product detail page
function navigateToProduct(productId) {
    window.location.href = `product-detail.html?id=${productId}`;
}
