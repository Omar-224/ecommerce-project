
const SUPABASE_URL = "https://dakkzanheeedeulgodgh.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRha2t6YW5oZWVlZGV1bGdvZGdoIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTEyMDAyNzksImV4cCI6MjEwNjc3NjI3OX0.wjzthb8K4_7yt4OXRHOrhiaKEY25pBf7MPMnSfNri1I";

const supabaseClient = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_ANON_KEY
);



// ==============================
// LAB 5: SHOPPING CART
// ==============================


// 1. Product Dataset
const products = [
    {
        id: 1,
        name: "Business Laptop",
        category: "Computers",
        price: 3499,
        stock: 10
    },

    {
        id: 2,
        name: "IPhone17",
        category: "Phones",
        price: 299,
        stock: 25
    },

    {
        id: 3,
        name: "Camera Device",
        category: "Samsung Camera",
        price: 180,
        stock: 0
    },
     {
        id: 4,
        name: "HP Laptop",
        category: "Computers",
        price: 2999,
        stock: 4
    },

    {
        id: 5,
        name: "Lenovo Laptop",
        category: "Computers",
        price: 2599,
        stock: 8
    },

    {
        id: 6,
        name: "Wireless Mouse",
        category: "Accessories",
        price: 129,
        stock: 25
    },

    {
        id: 7,
        name: "Keyboard",
        category: "Accessories",
        price: 199,
        stock: 3
    },

    {
        id: 8,
        name: "USB-C Cable",
        category: "Accessories",
        price: 49,
        stock: 20
    },

    {
        id: 9,
        name: "Headphones",
        category: "Accessories",
        price: 299,
        stock: 6
    },

    {
        id: 10,
        name: "Smartphone",
        category: "Phones",
        price: 2499,
        stock: 0
    },

    {
        id: 11,
        name: "iPhone 15",
        category: "Phones",
        price: 3299,
        stock: 5
    },

    {
        id: 12,
        name: "Samsung Galaxy",
        category: "Phones",
        price: 2799,
        stock: 12
    },

    {
        id: 13,
        name: "Google Pixel",
        category: "Phones",
        price: 2399,
        stock: 2
    },

    {
        id: 14,
        name: "Tablet",
        category: "Computers",
        price: 1599,
        stock: 7
    },

    {
        id: 15,
        name: "Webcam",
        category: "Accessories",
        price: 179,
        stock: 10
    },

    {
        id: 16,
        name: "Gaming Monitor",
        category: "Computers",
        price: 1899,
        stock: 0
    },

    {
        id: 17,
        name: "Power Bank",
        category: "Accessories",
        price: 99,
        stock: 1,
    }
];

// Store products loaded from Supabase
let allProducts = [];

let currentCategory = "All";
let searchTerm = "";
let sortOrder = "default";

// Display Products
function renderProducts(list) {

    const container = document.getElementById("product-list");

    if (!container) return;

    if (list.length === 0) {
        container.innerHTML = "<p>No products found.</p>";
        return;
    }

    container.innerHTML = list.map(prod => {

        const productId = prod.product_id ?? prod.id;

        return `
            <div class="product">

                <h3>${prod.name}</h3>

                <p>AED ${prod.price}</p>

                <p>Stock: ${prod.stock}</p>

                <button onclick='addToCart(${JSON.stringify(prod)})'>
                    Add to Cart
                </button>

                <a href="product-detail.html?id=${prod.product_id}">
                    View Details
                </a>

            </div>
        `;

    }).join("");
}

// Search, Category Filter and Sorting
function updateProductView() {

    let filtered = [...allProducts];

    // Category filter
    if (currentCategory !== "All") {
        filtered = filtered.filter(
            p => p.category === currentCategory
        );
    }

    // Search filter
    filtered = filtered.filter(
        p => p.name.toLowerCase().includes(searchTerm)
    );

    // Price sorting
    if (sortOrder === "low-high") {
        filtered.sort((a, b) => a.price - b.price);
    }

    if (sortOrder === "high-low") {
        filtered.sort((a, b) => b.price - a.price);
    }

    renderProducts(filtered);
}

// Load Products from Supabase
async function loadProducts() {

    const container = document.getElementById("product-list");

    if (!container) return;

    container.innerHTML = "<p>Loading products...</p>";

    const { data, error } = await supabaseClient
        .from("product")
        .select("*");

    if (error) {

        console.error("Supabase Error:", error);

        container.innerHTML =
            `<p>Could not load products: ${error.message}</p>`;

        return;
    }

    allProducts = data || [];

    // Lab 10 fix: product table stores category_id, so look up the category name
    const { data: cats } = await supabaseClient
        .from("category")
        .select("*");

    const catNames = {};
    (cats || []).forEach(c => { catNames[c.category_id] = c.category_name; });
    allProducts.forEach(p => { p.category = catNames[p.category_id] || p.category || ""; });

    buildCategoryButtons(cats || []);

    updateProductView();
}

// Search
const searchBox = document.getElementById("search-box");

if (searchBox) {

    searchBox.addEventListener("input", e => {

        searchTerm = e.target.value.toLowerCase();

        updateProductView();
    });
}

// Category Filter (buttons are built from the category table)
function buildCategoryButtons(cats) {
    const box = document.getElementById("category-buttons");
    if (!box) return;

    box.innerHTML = '<button class="category-btn" data-category="All">All</button>' +
        [...new Set(cats.map(c => c.category_name))]   // unique names only
            .map(name => `<button class="category-btn" data-category="${name}">${name}</button>`).join("");

    box.querySelectorAll(".category-btn").forEach(btn => {
        btn.addEventListener("click", () => {
            currentCategory = btn.dataset.category;
            updateProductView();
        });
    });
}

// Price Sorting
const sortSelect = document.getElementById("sort-select");

if (sortSelect) {

    sortSelect.addEventListener("change", e => {

        sortOrder = e.target.value;

        updateProductView();
    });
}

// Start loading
loadProducts();

// cart shopping code
function getCart() {
    return JSON.parse(
        localStorage.getItem("cart") || "[]"
    );
}

// save cart function
function saveCart(cart) {
    localStorage.setItem(
        "cart",
        JSON.stringify(cart)
    );
}

// Update product quantity
function updateQuantity(productId, quantity) {

    const cart = getCart();

    const item = cart.find(
        p => String(p.product_id) === String(productId)
    );

    if (!item) return;

    const newQuantity = parseInt(quantity);

    if (isNaN(newQuantity) || newQuantity < 1) {
        return;
    }

    item.quantity = newQuantity;

    saveCart(cart);
}

// Remove product from cart
function removeFromCart(productId) {

    let cart = getCart();

    cart = cart.filter(
        p => String(p.product_id) !== String(productId)
    );

    saveCart(cart);
}

// add product to cart
function addToCart(product) {

    const cart = getCart();

    const productId = product.product_id ?? product.id;

    const existing = cart.find(
        item => item.product_id === productId
    );

    if (existing) {

        existing.quantity += 1;

    } else {

        cart.push({
            ...product,
            product_id: productId,
            quantity: 1
        });
    }

    saveCart(cart);

    alert("Product added to cart!");
}

// render card function
function renderCart() {
    const cart = getCart();
    const container = document.getElementById("cart-items");

    if (cart.length === 0) {
        container.innerHTML = "<p>Your cart is empty.</p>";
        document.getElementById("subtotal").textContent = "0.00";
        return;
    }

    let subtotal = 0;

    container.innerHTML = cart.map(item => {
        const lineTotal = item.price * item.quantity;
        subtotal += lineTotal;

        return `
            <div class="cart-item">
                <span>${item.name}</span>

                <input
                    type="number"
                    min="1"
                    value="${item.quantity}"
                    onchange="
                        updateQuantity(
                            ${item.product_id},
                            this.value
                        );
                        renderCart();
                    "
                >

                <span>AED ${lineTotal.toFixed(2)}</span>

                <button
                    onclick="
                        removeFromCart(${item.product_id});
                        renderCart();
                    "
                >
                    Remove
                </button>
            </div>
        `;
    }).join("");

    //renderCart();

    document.getElementById("subtotal").textContent =
        subtotal.toFixed(2);
}

if (document.getElementById("cart-items")) {
    renderCart();
}

// registeration steps.......................................................
const registerForm = document.getElementById("register-form");

if (registerForm) {

    registerForm.addEventListener("submit", async (e) => {

        e.preventDefault();

        const email = document.getElementById("email").value.trim();
        const password = document.getElementById("password").value;

        try {

            const { data, error } = await supabaseClient.auth.signUp({
                email: email,
                password: password
            });

            if (error) {
                alert("Registration Error: " + error.message);
                console.error(error);
                return;
            }

            alert("Registration request successful. Please check your email if confirmation is required.");

            console.log("Registration result:", data);

        } catch (err) {

            console.error("Unexpected error:", err);
            alert("Something went wrong. Check the browser console.");

        }

    });
}
//User logging............................................
const loginForm = document.getElementById("login-form");

if (loginForm) {

    loginForm.addEventListener("submit", async e => {

        e.preventDefault();

        const email = document.getElementById("email").value;
        const password = document.getElementById("password").value;

        const { error } = await supabaseClient.auth.signInWithPassword({
            email,
            password
        });

        if (error) {
            alert(error.message);
        } else {
            window.location.href = "index.html";
        }
    });
}
//checking steps....................................................................
const checkoutButton =
    document.getElementById("checkout-btn");

if (checkoutButton) {

    checkoutButton.addEventListener("click", async () => {

        const user = await requireLogin();

        if (!user) return;

        const cart = getCart();

        if (cart.length === 0) {
            alert("Your cart is empty!");
            return;
        }

        window.location.href = "checkout.html";

    });
}

// Update NAV For Auth
async function updateNavForAuth() {
    const {
        data: { user }
    } = await supabaseClient.auth.getUser();

    const navSlot =
        document.getElementById("auth-nav-slot");

    if (!navSlot) return;

    if (user) {
        navSlot.innerHTML = `
            <span>Hi, ${user.email}</span>
            <a href="#" id="logout-link">Log out</a>
        `;

        document
            .getElementById("logout-link")
            .addEventListener("click", async e => {
                e.preventDefault();
                await logout();
            });

    } else {
        navSlot.innerHTML =
            '<a href="login.html">Login</a>';
    }
}

//User logging out
async function logout() {
    const { error } = await supabaseClient.auth.signOut();

    if (error) {
        alert(error.message);
        return;
    }

    window.location.href = "index.html";
    
}

updateNavForAuth();

// Restrict checkout to logged-in users
async function requireLogin() {
    const {
        data: { user },
        error
    } = await supabaseClient.auth.getUser();
     
    if (error || !user) {
        window.location.href = "login.html";
        return null;
    }

    return user;
}


// ==============================
// LAB 9: SMART PRODUCT SEARCH
// ==============================

function scoreProduct(product, queryWords) {
    const text = `${product.name} ${product.description || ""} ${product.category || ""}`.toLowerCase();
    let score = 0;
    queryWords.forEach(word => {
        if (text.includes(word)) score += 1;
    });
    return score;
}

function extractMaxPrice(query) {
    const match = query.match(/under\s+(\d+)|below\s+(\d+)/i);
    if (!match) return null;
    return Number(match[1] || match[2]);
}

function smartSearch(query, products) {
    const maxPrice = extractMaxPrice(query);
    let candidates = maxPrice !== null ? products.filter(p => Number(p.price) <= maxPrice) : products;

    // remove "under 500" so those words are not scored as keywords
    const keywordPart = query.replace(/(under|below)\s+\d+/gi, " ");
    const queryWords = keywordPart.toLowerCase().split(/\s+/).filter(w => w.length > 2);

    if (queryWords.length === 0) {
        return maxPrice !== null
            ? candidates.slice().sort((a, b) => a.price - b.price).slice(0, 5)
            : [];
    }

    return candidates
        .map(p => ({ product: p, score: scoreProduct(p, queryWords) }))
        .filter(r => r.score > 0)
        .sort((a, b) => b.score - a.score)
        .slice(0, 5)
        .map(r => r.product);
}

const smartBox = document.getElementById("smart-search");

if (smartBox) {
    smartBox.addEventListener("input", e => {
        const query = e.target.value;
        const resultsDiv = document.getElementById("smart-results");

        if (query.length < 3) { resultsDiv.innerHTML = ""; return; }

        // allProducts is already loaded from Supabase by loadProducts()
        const matches = smartSearch(query, allProducts);

        resultsDiv.innerHTML = matches.length
            ? matches.map(p => `<p>${p.name} — AED ${p.price} <a href="product-detail.html?id=${p.product_id}">View</a></p>`).join("")
            : "<p>No matches. Try different words.</p>";
    });
}


// ==============================
// LAB 10: CHECKOUT + ORDER CONFIRMATION
// ==============================

function escapeHTML(text) {
    return String(text ?? "").replace(/[&<>"']/g, c => ({
        "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    }[c]));
}

async function renderCheckout() {
    const summary = document.getElementById("checkout-summary");
    if (!summary) return;

    const user = await requireLogin();
    if (!user) return;

    const cart = getCart();

    if (cart.length === 0) {
        summary.innerHTML = '<p>Your cart is empty. <a href="products.html">Go shopping</a></p>';
        document.getElementById("place-order-btn").style.display = "none";
        return;
    }

    let total = 0;
    summary.innerHTML = cart.map(item => {
        const line = item.price * item.quantity;
        total += line;
        return `<p>${escapeHTML(item.name)} × ${item.quantity} = AED ${line.toFixed(2)}</p>`;
    }).join("") + `<h3>Total: AED ${total.toFixed(2)}</h3>`;

    const nameInput = document.getElementById("customer-name");
    if (nameInput && !nameInput.value) nameInput.value = user.email.split("@")[0];
}

async function placeOrder() {
    const btn = document.getElementById("place-order-btn");
    const msg = document.getElementById("checkout-message");

    const user = await requireLogin();
    if (!user) return;

    const cart = getCart();
    const name = document.getElementById("customer-name").value.trim();

    // Input validation
    if (cart.length === 0) { msg.textContent = "Your cart is empty."; return; }
    if (name.length < 2 || name.length > 60) { msg.textContent = "Please enter a name between 2 and 60 characters."; return; }
    if (cart.some(i => !Number.isInteger(i.quantity) || i.quantity < 1 || i.quantity > 20)) {
        msg.textContent = "Each quantity must be a whole number from 1 to 20.";
        return;
    }

    btn.disabled = true;
    msg.textContent = "Placing your order...";

    try {
        // 1. Re-read current prices from Supabase (do not trust prices saved in the browser)
        const ids = cart.map(i => i.product_id);
        const { data: dbProducts, error: pErr } = await supabaseClient
            .from("product")
            .select("product_id, price, stock")
            .in("product_id", ids);
        if (pErr) throw pErr;

        const priceOf = {};
        dbProducts.forEach(p => { priceOf[p.product_id] = Number(p.price); });

        const items = cart.map(i => ({
            product_id: i.product_id,
            quantity: i.quantity,
            price: priceOf[i.product_id]
        }));
        if (items.some(i => i.price === undefined)) throw new Error("A product in your cart no longer exists.");

        const total = items.reduce((sum, i) => sum + i.price * i.quantity, 0);

        // 2. Find or create the customer row for this logged-in email
        let { data: customer, error: cErr } = await supabaseClient
            .from("customer")
            .select("customer_id")
            .eq("email", user.email)
            .maybeSingle();
        if (cErr) throw cErr;

        if (!customer) {
            const res = await supabaseClient
                .from("customer")
                .insert({ name: name, email: user.email })
                .select("customer_id")
                .single();
            if (res.error) throw res.error;
            customer = res.data;
        }

        // 3. Create the order
        const { data: order, error: oErr } = await supabaseClient
            .from("orderr")
            .insert({ customer_id: customer.customer_id, total: total, status: "Pending" })
            .select("order_id")
            .single();
        if (oErr) throw oErr;

        // 4. Add the order items
        const { error: iErr } = await supabaseClient
            .from("order_item")
            .insert(items.map(i => ({ ...i, order_id: order.order_id })));
        if (iErr) throw iErr;

        // 5. Confirmation
        saveCart([]);
        document.getElementById("checkout-form").style.display = "none";
        document.getElementById("confirmation").innerHTML = `
            <h2>Thank you, ${escapeHTML(name)}!</h2>
            <p>Your order <strong>#${order.order_id}</strong> has been placed.</p>
            <p>Total paid: AED ${total.toFixed(2)}</p>
            <p>Status: Pending</p>
            <a href="products.html">Continue shopping</a>
        `;
    } catch (err) {
        console.error("Checkout error:", err);
        msg.textContent = "Could not place order: " + err.message;
        btn.disabled = false;
    }
}

if (document.getElementById("checkout-summary")) {
    renderCheckout();
    document.getElementById("place-order-btn").addEventListener("click", placeOrder);
}
