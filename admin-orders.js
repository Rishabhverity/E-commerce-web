let allOrders = [];

// Initialize
document.addEventListener("DOMContentLoaded", () => {
    loadOrders();
    setupSearchFilter();
    updateStats();
});

// Load orders from localStorage
function loadOrders() {
    const orders = JSON.parse(localStorage.getItem("orders")) || [];
    allOrders = orders.sort((a, b) => new Date(b.date) - new Date(a.date));
    displayOrders(allOrders);
}

// Display orders in table
function displayOrders(orders) {
    const tableBody = document.getElementById("ordersTableBody");
    const noOrders = document.getElementById("noOrders");

    if (orders.length === 0) {
        tableBody.innerHTML = "";
        noOrders.style.display = "block";
        return;
    }

    noOrders.style.display = "none";
    tableBody.innerHTML = "";

    orders.forEach(order => {
        const row = document.createElement("tr");
        const dateObj = new Date(order.date);
        const formattedDate = dateObj.toLocaleDateString() + " " + dateObj.toLocaleTimeString();
        const statusClass = `status-${order.status || 'pending'}`;

        row.innerHTML = `
            <td>#${order.id}</td>
            <td>${formattedDate}</td>
            <td>${order.customerEmail || "N/A"}</td>
            <td>${order.items.length}</td>
            <td>$${order.totalAmount.toFixed(2)}</td>
            <td>
                <span class="status-badge ${statusClass}">
                    ${(order.status || 'pending').charAt(0).toUpperCase() + (order.status || 'pending').slice(1)}
                </span>
            </td>
            <td>
                <button class="view-btn" onclick="viewOrderDetails(${order.id})">View</button>
            </td>
        `;
        tableBody.appendChild(row);
    });
}

// Setup search filter
function setupSearchFilter() {
    const searchInput = document.getElementById("searchInput");
    searchInput.addEventListener("keyup", (e) => {
        const searchTerm = e.target.value.toLowerCase();
        const filtered = allOrders.filter(order =>
            order.id.toString().includes(searchTerm) ||
            (order.customerEmail && order.customerEmail.toLowerCase().includes(searchTerm))
        );
        displayOrders(filtered);
    });
}

// Update statistics
function updateStats() {
    const totalOrders = allOrders.length;
    const totalRevenue = allOrders.reduce((sum, order) => sum + order.totalAmount, 0);
    const totalItems = allOrders.reduce((sum, order) => sum + order.items.length, 0);

    document.getElementById("totalOrders").textContent = totalOrders;
    document.getElementById("totalRevenue").textContent = "$" + totalRevenue.toFixed(2);
    document.getElementById("totalItems").textContent = totalItems;
}

// View order details
function viewOrderDetails(orderId) {
    window.location.href = `admin-order-details.html?id=${orderId}`;
}
