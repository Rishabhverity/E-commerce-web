let allProducts = [];
let selectedProductId = null;
let selectedImageBase64 = null;

// Utility function to safely encode SVG with emojis
function encodeToBase64(str) {
    return btoa(unescape(encodeURIComponent(str)));
}

// Generate product image with emoji
function generateProductImage(text, emoji = "📦", size = 60) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}"><rect fill="#f0f0f0" width="${size}" height="${size}"/><text x="50%" y="50%" font-size="${Math.floor(size/2)}" text-anchor="middle" dominant-baseline="middle">${emoji}</text></svg>`;
    return `data:image/svg+xml;base64,${encodeToBase64(svg)}`;
}

// Default products with emoji images
const defaultProducts = [
    { id: 1, name: "Wireless Headphones", category: "electronics", price: 79.99, image: generateProductImage("Wireless Headphones", "🎧", 60), description: "Premium wireless headphones with noise cancellation, 30-hour battery life, and premium sound quality.", specs: ["Noise Cancellation", "30-hour Battery", "Bluetooth 5.0", "Premium Audio"] },
    { id: 2, name: "USB-C Cable", category: "electronics", price: 12.99, image: generateProductImage("USB-C Cable", "🔌", 60), description: "Durable USB-C charging cable with fast data transfer. Perfect for all your devices.", specs: ["2 Meter Length", "Fast Charging", "Durable Design", "Universal Compatibility"] },
    { id: 3, name: "T-Shirt", category: "clothing", price: 24.99, image: generateProductImage("T-Shirt", "👕", 60), description: "Comfortable 100% cotton t-shirt, perfect for everyday wear.", specs: ["100% Cotton", "Available in Multiple Colors", "Machine Washable", "Comfortable Fit"] },
    { id: 4, name: "Jeans", category: "clothing", price: 49.99, image: generateProductImage("Jeans", "👖", 60), description: "Classic blue jeans with perfect fit and durability.", specs: ["Premium Denim", "Classic Design", "Comfortable Fit", "Long-lasting"] },
    { id: 5, name: "JavaScript Guide", category: "books", price: 34.99, image: generateProductImage("JavaScript Guide", "📖", 60), description: "Comprehensive guide to mastering JavaScript programming.", specs: ["500+ Pages", "Beginner to Advanced", "Practical Examples", "Updated Content"] },
    { id: 6, name: "Web Design Book", category: "books", price: 29.99, image: generateProductImage("Web Design Book", "📚", 60), description: "Learn web design principles and modern techniques.", specs: ["Illustrated", "Best Practices", "Project-based", "Professional Tips"] },
    { id: 7, name: "Plant Pot", category: "home", price: 19.99, image: generateProductImage("Plant Pot", "🪴", 60), description: "Beautiful ceramic plant pot with drainage hole.", specs: ["Ceramic Material", "Drainage Hole", "8 inch Diameter", "Easy to Clean"] },
    { id: 8, name: "Desk Lamp", category: "home", price: 44.99, image: generateProductImage("Desk Lamp", "💡", 60), description: "Modern LED desk lamp with adjustable brightness.", specs: ["LED Technology", "Adjustable Brightness", "Touch Control", "Eye Care"] },
    { id: 9, name: "Smartphone", category: "electronics", price: 599.99, image: generateProductImage("Smartphone", "📱", 60), description: "Latest smartphone with advanced features and high performance.", specs: ["6.5 inch Display", "128GB Storage", "48MP Camera", "5G Ready"] },
    { id: 10, name: "Jacket", category: "clothing", price: 89.99, image: generateProductImage("Jacket", "🧥", 60), description: "Stylish and warm jacket for all seasons.", specs: ["Water-resistant", "Multiple Pockets", "Premium Fabric", "Comfortable Fit"] },
];

// Initialize
document.addEventListener("DOMContentLoaded", () => {
    loadAllProducts();
    setupSearchFilter();
    setupEditForm();
    setupImageUpload();
});

// Load all products
function loadAllProducts() {
    const adminProducts = JSON.parse(localStorage.getItem("adminProducts")) || [];
    
    const productMap = new Map();
    defaultProducts.forEach(p => productMap.set(p.id, p));
    adminProducts.forEach(p => productMap.set(p.id, p));
    
    allProducts = Array.from(productMap.values()).sort((a, b) => a.id - b.id);
    console.log("All products loaded:", allProducts.length);
    displayProducts(allProducts);
}

// Display products in table
function displayProducts(products) {
    const tableBody = document.getElementById("productsTableBody");
    const noProducts = document.getElementById("noProducts");

    if (products.length === 0) {
        tableBody.innerHTML = "";
        noProducts.style.display = "block";
        return;
    }

    noProducts.style.display = "none";
    tableBody.innerHTML = "";

    products.forEach(product => {
        const row = document.createElement("tr");
        const imageUrl = product.image || getPlaceholderImage();
        
        console.log("Displaying product:", product.name, "Image:", imageUrl.substring(0, 50) + "...");

        row.innerHTML = `
            <td>
                <img src="${imageUrl}" alt="${product.name}" class="product-table-image" onerror="this.src='https://via.placeholder.com/60x60?text=No+Image'">
            </td>
            <td>${product.name}</td>
            <td>${product.category}</td>
            <td>$${product.price.toFixed(2)}</td>
            <td>
                <div class="action-buttons">
                    <button class="edit-btn" onclick="openEditModal(${product.id})">Edit</button>
                    <button class="delete-btn" onclick="deleteProduct(${product.id})">Delete</button>
                </div>
            </td>
        `;
        tableBody.appendChild(row);
    });
}

// Get placeholder image
function getPlaceholderImage() {
    return "https://via.placeholder.com/60x60?text=No+Image";
}

// Setup search filter
function setupSearchFilter() {
    const searchInput = document.getElementById("searchInput");
    searchInput.addEventListener("keyup", (e) => {
        const searchTerm = e.target.value.toLowerCase();
        const filtered = allProducts.filter(product =>
            product.name.toLowerCase().includes(searchTerm)
        );
        displayProducts(filtered);
    });
}

// Open edit modal
function openEditModal(productId) {
    selectedProductId = productId;
    selectedImageBase64 = null;

    const product = allProducts.find(p => p.id === productId);
    if (!product) return;

    // Populate form
    document.getElementById("editProductName").value = product.name;
    document.getElementById("editCategory").value = product.category;
    document.getElementById("editPrice").value = product.price;
    document.getElementById("editDescription").value = product.description || "";
    document.getElementById("editSpecs").value = product.specs ? product.specs.join(", ") : "";

    // Display current image
    if (product.image) {
        displayEditImagePreview(product.image);
    } else {
        document.getElementById("editImagePreview").innerHTML = "";
    }

    // Show modal
    document.getElementById("editModal").classList.add("show");
}

// Close modal
function closeModal() {
    document.getElementById("editModal").classList.remove("show");
    clearEditErrors();
    selectedImageBase64 = null;
}

// Setup edit form
function setupEditForm() {
    const form = document.getElementById("editForm");
    form.addEventListener("submit", handleEditSubmit);
}

// Handle edit form submission
function handleEditSubmit(e) {
    e.preventDefault();

    clearEditErrors();

    if (!validateEditForm()) {
        return;
    }

    updateProduct();
    showEditSuccessMessage();
    closeModal();
    loadAllProducts();
}

// Validate edit form
function validateEditForm() {
    const name = document.getElementById("editProductName").value.trim();
    const category = document.getElementById("editCategory").value.trim();
    const price = document.getElementById("editPrice").value.trim();
    const description = document.getElementById("editDescription").value.trim();

    let isValid = true;

    if (!name) {
        showEditError("editNameError", "Product name is required");
        isValid = false;
    }

    if (!category) {
        showEditError("editCategoryError", "Please select a category");
        isValid = false;
    }

    if (!price || isNaN(price) || price <= 0) {
        showEditError("editPriceError", "Please enter a valid price");
        isValid = false;
    }

    if (!description) {
        showEditError("editDescriptionError", "Description is required");
        isValid = false;
    }

    return isValid;
}

// Show edit error
function showEditError(errorId, message) {
    const errorElement = document.getElementById(errorId);
    errorElement.textContent = message;
    errorElement.classList.add("show");
}

// Clear edit errors
function clearEditErrors() {
    document.querySelectorAll("#editForm .error-message").forEach(el => {
        el.textContent = "";
        el.classList.remove("show");
    });
}

// Update product
function updateProduct() {
    const name = document.getElementById("editProductName").value.trim();
    const category = document.getElementById("editCategory").value;
    const price = parseFloat(document.getElementById("editPrice").value);
    const description = document.getElementById("editDescription").value.trim();
    const specsInput = document.getElementById("editSpecs").value.trim();
    const specs = specsInput ? specsInput.split(",").map(s => s.trim()) : [];

    // Find and update product
    const productIndex = allProducts.findIndex(p => p.id === selectedProductId);
    if (productIndex !== -1) {
        const updatedProduct = {
            ...allProducts[productIndex],
            name,
            category,
            price,
            description,
            specs,
            image: selectedImageBase64 || allProducts[productIndex].image
        };
        
        console.log("Updating product:", updatedProduct.name, "Image updated:", selectedImageBase64 ? "YES" : "NO");
        allProducts[productIndex] = updatedProduct;
    }

    // Save to localStorage
    saveAllProducts();
}

// Save all products
function saveAllProducts() {
    const adminProducts = allProducts.filter(p => p.id > 10);
    const mainProducts = allProducts.filter(p => p.id <= 10);

    console.log("Saving products - Admin:", adminProducts.length, "Main:", mainProducts.length);
    localStorage.setItem("adminProducts", JSON.stringify(adminProducts));
    localStorage.setItem("mainProducts", JSON.stringify(mainProducts));
}

// Show edit success message
function showEditSuccessMessage() {
    const successMessage = document.getElementById("editSuccessMessage");
    successMessage.classList.add("show");

    setTimeout(() => {
        successMessage.classList.remove("show");
    }, 2000);
}

// Setup image upload for edit
function setupImageUpload() {
    const fileInput = document.getElementById("editProductImage");
    const fileLabel = document.querySelector("#editProductImage").nextElementSibling;

    fileInput.addEventListener("change", (e) => {
        handleEditFileSelect(e.target.files[0]);
    });

    fileLabel.addEventListener("dragover", (e) => {
        e.preventDefault();
        e.stopPropagation();
        fileLabel.classList.add("drag-over");
    });

    fileLabel.addEventListener("dragleave", () => {
        fileLabel.classList.remove("drag-over");
    });

    fileLabel.addEventListener("drop", (e) => {
        e.preventDefault();
        e.stopPropagation();
        fileLabel.classList.remove("drag-over");
        const files = e.dataTransfer.files;
        if (files.length > 0) {
            handleEditFileSelect(files[0]);
        }
    });
}

// Handle edit file selection
function handleEditFileSelect(file) {
    if (!file) return;

    if (!file.type.startsWith("image/")) {
        showEditError("editImageError", "Please select a valid image file");
        return;
    }

    const maxSize = 5 * 1024 * 1024;
    if (file.size > maxSize) {
        showEditError("editImageError", "Image size must be less than 5MB");
        return;
    }

    const imageError = document.getElementById("editImageError");
    imageError.textContent = "";
    imageError.classList.remove("show");

    const reader = new FileReader();
    reader.onload = (e) => {
        selectedImageBase64 = e.target.result;
        displayEditImagePreview(selectedImageBase64);
    };
    reader.readAsDataURL(file);
}

// Display edit image preview
function displayEditImagePreview(imageData) {
    const imagePreview = document.getElementById("editImagePreview");
    imagePreview.innerHTML = "";
    imagePreview.classList.add("has-image");

    const img = document.createElement("img");
    img.src = imageData;
    img.alt = "Product preview";

    const removeBtn = document.createElement("button");
    removeBtn.type = "button";
    removeBtn.className = "remove-image-btn";
    removeBtn.textContent = "Remove";
    removeBtn.addEventListener("click", (e) => {
        e.preventDefault();
        removeEditImage();
    });

    imagePreview.appendChild(img);
    imagePreview.appendChild(removeBtn);
}

// Remove edit image
function removeEditImage() {
    selectedImageBase64 = null;
    document.getElementById("editProductImage").value = "";
    document.getElementById("editImagePreview").innerHTML = "";
    document.getElementById("editImagePreview").classList.remove("has-image");
}

// Delete product
function deleteProduct(productId) {
    if (confirm("Are you sure you want to delete this product?")) {
        allProducts = allProducts.filter(p => p.id !== productId);
        saveAllProducts();
        loadAllProducts();
    }
}
