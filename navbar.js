document.addEventListener("DOMContentLoaded", () => {
    setupNavbarToggle();
    updateCartBadge();
    
    // Update cart badge whenever cart changes
    window.addEventListener("storage", updateCartBadge);
});

// Setup mobile menu toggle
function setupNavbarToggle() {
    const navbarToggle = document.getElementById("navbarToggle");
    const navbarMenu = document.getElementById("navbarMenu");

    if (navbarToggle) {
        navbarToggle.addEventListener("click", () => {
            navbarMenu.classList.toggle("active");
        });

        // Close menu when clicking on a link
        const navbarLinks = navbarMenu.querySelectorAll(".navbar-link");
        navbarLinks.forEach(link => {
            link.addEventListener("click", () => {
                navbarMenu.classList.remove("active");
            });
        });
    }
}

// Update cart badge count
function updateCartBadge() {
    const cartBadge = document.getElementById("cartBadge");
    if (cartBadge) {
        const cart = JSON.parse(localStorage.getItem("cart")) || [];
        const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
        cartBadge.textContent = totalItems;
        
        // Hide badge if cart is empty
        if (totalItems === 0) {
            cartBadge.style.display = "none";
        } else {
            cartBadge.style.display = "flex";
        }
    }
}
