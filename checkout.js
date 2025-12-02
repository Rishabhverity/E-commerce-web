const SHIPPING_COST = 10;
const TAX_RATE = 0.08;

// Initialize
document.addEventListener("DOMContentLoaded", () => {
    displayOrderSummary();
    setupFormHandlers();
});

// Display order summary
function displayOrderSummary() {
    const cart = getCart();
    const summaryItems = document.getElementById("summaryItems");
    
    summaryItems.innerHTML = "";
    
    cart.forEach(item => {
        const itemDiv = document.createElement("div");
        itemDiv.className = "summary-item";
        const subtotal = item.price * item.quantity;
        
        itemDiv.innerHTML = `
            <span class="summary-item-name">${item.name}</span>
            <span class="summary-item-qty">x${item.quantity}</span>
            <span class="summary-item-price">$${subtotal.toFixed(2)}</span>
        `;
        
        summaryItems.appendChild(itemDiv);
    });

    updateSummary(cart);
}

// Update summary totals
function updateSummary(cart) {
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const shipping = SHIPPING_COST;
    const tax = subtotal * TAX_RATE;
    const total = subtotal + shipping + tax;

    document.getElementById("summarySubtotal").textContent = "$" + subtotal.toFixed(2);
    document.getElementById("summaryShipping").textContent = "$" + shipping.toFixed(2);
    document.getElementById("summaryTax").textContent = "$" + tax.toFixed(2);
    document.getElementById("summaryTotal").textContent = "$" + total.toFixed(2);
}

// Get cart from localStorage
function getCart() {
    const cart = localStorage.getItem("cart");
    return cart ? JSON.parse(cart) : [];
}

// Setup form handlers
function setupFormHandlers() {
    const form = document.getElementById("checkoutForm");
    form.addEventListener("submit", handleFormSubmit);
}

// Handle form submission
function handleFormSubmit(e) {
    e.preventDefault();

    clearErrors();

    if (!validateForm()) {
        return;
    }

    const formData = getFormData();
    const cart = getCart();

    createOrder(formData, cart);
}

// Validate form
function validateForm() {
    const firstName = document.getElementById("firstName").value.trim();
    const lastName = document.getElementById("lastName").value.trim();
    const email = document.getElementById("email").value.trim();
    const phone = document.getElementById("phone").value.trim();
    const address = document.getElementById("address").value.trim();
    const city = document.getElementById("city").value.trim();
    const state = document.getElementById("state").value.trim();
    const zipCode = document.getElementById("zipCode").value.trim();
    const country = document.getElementById("country").value.trim();
    const terms = document.getElementById("terms").checked;

    let isValid = true;

    if (!firstName) {
        showError("firstNameError", "First name is required");
        isValid = false;
    }

    if (!lastName) {
        showError("lastNameError", "Last name is required");
        isValid = false;
    }

    if (!email || !isValidEmail(email)) {
        showError("emailError", "Valid email is required");
        isValid = false;
    }

    if (!phone) {
        showError("phoneError", "Phone number is required");
        isValid = false;
    }

    if (!address) {
        showError("addressError", "Address is required");
        isValid = false;
    }

    if (!city) {
        showError("cityError", "City is required");
        isValid = false;
    }

    if (!state) {
        showError("stateError", "State is required");
        isValid = false;
    }

    if (!zipCode) {
        showError("zipCodeError", "Zip code is required");
        isValid = false;
    }

    if (!country) {
        showError("countryError", "Country is required");
        isValid = false;
    }

    if (!terms) {
        showError("termsError", "You must agree to the terms");
        isValid = false;
    }

    return isValid;
}

// Show error
function showError(errorId, message) {
    const errorElement = document.getElementById(errorId);
    errorElement.textContent = message;
    errorElement.classList.add("show");

    const fieldName = errorId.replace("Error", "");
    const fieldElement = document.getElementById(fieldName);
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
    document.querySelectorAll("input, select").forEach(el => {
        el.classList.remove("error");
    });
}

// Validate email
function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

// Get form data
function getFormData() {
    return {
        firstName: document.getElementById("firstName").value.trim(),
        lastName: document.getElementById("lastName").value.trim(),
        email: document.getElementById("email").value.trim(),
        phone: document.getElementById("phone").value.trim(),
        address: document.getElementById("address").value.trim(),
        city: document.getElementById("city").value.trim(),
        state: document.getElementById("state").value.trim(),
        zipCode: document.getElementById("zipCode").value.trim(),
        country: document.getElementById("country").value.trim(),
        paymentMethod: document.querySelector("input[name='paymentMethod']:checked").value
    };
}

// Create order
function createOrder(formData, cart) {
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const shipping = SHIPPING_COST;
    const tax = subtotal * TAX_RATE;
    const total = subtotal + shipping + tax;

    const order = {
        id: generateOrderId(),
        date: new Date().toISOString(),
        items: cart,
        subtotal: subtotal,
        shippingCost: shipping,
        tax: tax,
        totalAmount: total,
        status: 'pending',
        customerName: formData.firstName + " " + formData.lastName,
        customerEmail: formData.email,
        customerPhone: formData.phone,
        customerAddress: formData.address + ", " + formData.city + ", " + formData.state + " " + formData.zipCode + ", " + formData.country,
        paymentMethod: formData.paymentMethod
    };

    // Save order
    const orders = JSON.parse(localStorage.getItem("orders")) || [];
    orders.push(order);
    localStorage.setItem("orders", JSON.stringify(orders));

    console.log("Order created:", order);

    showSuccessMessage();

    // Clear cart and redirect
    setTimeout(() => {
        localStorage.setItem("cart", JSON.stringify([]));
        alert("Thank you for your purchase! Order ID: #" + order.id);
        window.location.href = "index.html";
    }, 2000);
}

// Generate unique order ID
function generateOrderId() {
    return Math.floor(Math.random() * 100000) + 1000;
}

// Show success message
function showSuccessMessage() {
    const message = document.getElementById("successMessage");
    message.classList.add("show");
}
