let currentOrder = null;

// Initialize
document.addEventListener("DOMContentLoaded", () => {
    const orderId = getOrderIdFromUrl();
    loadOrderDetails(orderId);
});

// Get order ID from URL
function getOrderIdFromUrl() {
    const params = new URLSearchParams(window.location.search);
    return parseInt(params.get('id'));
}

// Load order details
function loadOrderDetails(orderId) {
    const orders = JSON.parse(localStorage.getItem("orders")) || [];
    currentOrder = orders.find(o => o.id === orderId);

    if (!currentOrder) {
        document.body.innerHTML = "<div style='padding: 40px; text-align: center;'><h1>Order not found</h1><a href='admin-orders.html' style='color: #007bff;'>← Back to Orders</a></div>";
        return;
    }

    displayOrderDetails();
}

// Display order details
function displayOrderDetails() {
    if (!currentOrder) return;

    const dateObj = new Date(currentOrder.date);
    const formattedDate = dateObj.toLocaleDateString() + " " + dateObj.toLocaleTimeString();

    document.getElementById("orderId").textContent = `Order #${currentOrder.id}`;
    document.getElementById("orderDate").textContent = `Date: ${formattedDate}`;
    document.getElementById("customerEmail").textContent = currentOrder.customerEmail || "N/A";
    document.getElementById("customerPhone").textContent = currentOrder.customerPhone || "N/A";
    document.getElementById("customerAddress").textContent = currentOrder.customerAddress || "N/A";

    // Set status
    const status = currentOrder.status || 'pending';
    document.getElementById("statusSelect").value = status;
    document.getElementById("statusBadge").textContent = status.charAt(0).toUpperCase() + status.slice(1);
    document.getElementById("statusBadge").className = `status-badge status-${status}`;

    // Display items
    displayOrderItems();

    // Display summary
    displayOrderSummary();
}

// Display order items
function displayOrderItems() {
    const itemsTableBody = document.getElementById("itemsTableBody");
    itemsTableBody.innerHTML = "";

    currentOrder.items.forEach(item => {
        const subtotal = item.price * item.quantity;
        const row = document.createElement("tr");
        row.innerHTML = `
            <td>${item.name}</td>
            <td>$${item.price.toFixed(2)}</td>
            <td>${item.quantity}</td>
            <td>$${subtotal.toFixed(2)}</td>
        `;
        itemsTableBody.appendChild(row);
    });
}

// Display order summary
function displayOrderSummary() {
    const subtotal = currentOrder.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const shipping = currentOrder.shippingCost || 10;
    const tax = currentOrder.tax || (subtotal * 0.08);

    document.getElementById("subtotal").textContent = "$" + subtotal.toFixed(2);
    document.getElementById("shipping").textContent = "$" + shipping.toFixed(2);
    document.getElementById("tax").textContent = "$" + tax.toFixed(2);
    document.getElementById("total").textContent = "$" + currentOrder.totalAmount.toFixed(2);
}

// Update order status
function updateOrderStatus() {
    const newStatus = document.getElementById("statusSelect").value;
    const orders = JSON.parse(localStorage.getItem("orders")) || [];
    const orderIndex = orders.findIndex(o => o.id === currentOrder.id);

    if (orderIndex !== -1) {
        orders[orderIndex].status = newStatus;
        localStorage.setItem("orders", JSON.stringify(orders));
        currentOrder.status = newStatus;
        displayOrderDetails();
        alert("Order status updated successfully!");
    }
}
