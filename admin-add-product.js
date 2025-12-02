let nextProductId = 11;
let selectedImageBase64 = null;

// Initialize
document.addEventListener("DOMContentLoaded", () => {
    initializeNextProductId();
    setupFormHandlers();
    setupImageUpload();
});

// Initialize next product ID
function initializeNextProductId() {
    const adminProducts = JSON.parse(localStorage.getItem("adminProducts")) || [];
    if (adminProducts.length > 0) {
        nextProductId = Math.max(...adminProducts.map(p => p.id)) + 1;
    } else {
        nextProductId = 11;
    }
    console.log("Next product ID:", nextProductId);
}

// Setup form handlers
function setupFormHandlers() {
    const form = document.getElementById("productForm");
    form.addEventListener("submit", handleFormSubmit);
}

// Setup image upload
function setupImageUpload() {
    const fileInput = document.getElementById("productImage");
    const fileLabel = document.querySelector(".file-upload-label");
    const imagePreview = document.getElementById("imagePreview");

    // File input change
    fileInput.addEventListener("change", (e) => {
        handleFileSelect(e.target.files[0]);
    });

    // Drag and drop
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
            handleFileSelect(files[0]);
        }
    });
}

// Handle file selection
function handleFileSelect(file) {
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith("image/")) {
        showError("imageError", "Please select a valid image file");
        return;
    }

    // Validate file size (5MB max)
    const maxSize = 5 * 1024 * 1024; // 5MB
    if (file.size > maxSize) {
        showError("imageError", "Image size must be less than 5MB");
        return;
    }

    // Clear previous errors
    const imageError = document.getElementById("imageError");
    imageError.textContent = "";
    imageError.classList.remove("show");

    // Read and display image
    const reader = new FileReader();
    reader.onload = (e) => {
        selectedImageBase64 = e.target.result;
        console.log("Image loaded, size:", selectedImageBase64.length);
        displayImagePreview(selectedImageBase64);
    };
    reader.onerror = () => {
        showError("imageError", "Failed to read image file");
    };
    reader.readAsDataURL(file);
}

// Display image preview
function displayImagePreview(imageData) {
    const imagePreview = document.getElementById("imagePreview");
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
        removeImage();
    });

    imagePreview.appendChild(img);
    imagePreview.appendChild(removeBtn);
}

// Remove image
function removeImage() {
    selectedImageBase64 = null;
    document.getElementById("productImage").value = "";
    document.getElementById("imagePreview").innerHTML = "";
    document.getElementById("imagePreview").classList.remove("has-image");
}

// Handle form submission
function handleFormSubmit(e) {
    e.preventDefault();

    // Clear previous errors
    clearErrors();

    // Validate form
    if (!validateForm()) {
        return;
    }

    // Get form data
    const product = getFormData();
    console.log("Product to save:", product);

    // Save product
    saveProduct(product);

    // Show success message
    showSuccessMessage();

    // Reset form
    document.getElementById("productForm").reset();
    removeImage();
}

// Validate form
function validateForm() {
    const name = document.getElementById("productName").value.trim();
    const category = document.getElementById("category").value.trim();
    const price = document.getElementById("price").value.trim();
    const description = document.getElementById("description").value.trim();

    let isValid = true;

    if (!name) {
        showError("nameError", "Product name is required");
        isValid = false;
    }

    if (!category) {
        showError("categoryError", "Please select a category");
        isValid = false;
    }

    if (!price || isNaN(price) || price <= 0) {
        showError("priceError", "Please enter a valid price");
        isValid = false;
    }

    if (!description) {
        showError("descriptionError", "Description is required");
        isValid = false;
    }

    if (!selectedImageBase64) {
        showError("imageError", "Please select a product image");
        isValid = false;
    }

    return isValid;
}

// Show error message
function showError(errorId, message) {
    const errorElement = document.getElementById(errorId);
    errorElement.textContent = message;
    errorElement.classList.add("show");

    const fieldName = errorId.replace("Error", "");
    let fieldElement;

    if (fieldName === "name") {
        fieldElement = document.getElementById("productName");
    } else if (fieldName === "image") {
        fieldElement = document.getElementById("productImage");
    } else {
        fieldElement = document.getElementById(fieldName);
    }

    if (fieldElement) {
        fieldElement.classList.add("error");
    }
}

// Clear errors
function clearErrors() {
    document.querySelectorAll(".error-message").forEach(el => {
        el.textContent = "";
        el.classList.remove("show");
    });
    document.querySelectorAll(".error").forEach(el => {
        el.classList.remove("error");
    });
}

// Utility function to safely encode SVG with emojis
function encodeToBase64(str) {
    return btoa(unescape(encodeURIComponent(str)));
}

// Generate product image with emoji
function generateProductImage(text, emoji = "📦", size = 250) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}"><rect fill="#f0f0f0" width="${size}" height="${size}"/><text x="50%" y="40%" font-size="${Math.floor(size/4)}" text-anchor="middle" dominant-baseline="middle">${emoji}</text><text x="50%" y="75%" font-size="${Math.floor(size/20)}" text-anchor="middle" fill="#666">${text}</text></svg>`;
    return `data:image/svg+xml;base64,${encodeToBase64(svg)}`;
}

// Get form data
function getFormData() {
    const name = document.getElementById("productName").value.trim();
    const category = document.getElementById("category").value;
    const price = parseFloat(document.getElementById("price").value);
    const description = document.getElementById("description").value.trim();
    const image = selectedImageBase64 || generateProductImage(name, "📦", 250);
    const specsInput = document.getElementById("specs").value.trim();
    const specs = specsInput ? specsInput.split(",").map(s => s.trim()) : [];

    return {
        id: nextProductId++,
        name,
        category,
        price,
        description,
        image,
        specs
    };
}

// Save product to localStorage
function saveProduct(product) {
    console.log("Saving product with image:", product.image ? "YES" : "NO");
    const adminProducts = JSON.parse(localStorage.getItem("adminProducts")) || [];
    adminProducts.push(product);
    localStorage.setItem("adminProducts", JSON.stringify(adminProducts));
    console.log("Product saved. Admin products count:", adminProducts.length);
}

// Show success message
function showSuccessMessage() {
    const successMessage = document.getElementById("successMessage");
    successMessage.classList.add("show");

    setTimeout(() => {
        successMessage.classList.remove("show");
    }, 3000);
}
