const WHATSAPP_NUMBER = "919900564114";
let allProducts = [];

async function loadProducts() {
  const grid = document.getElementById("product-grid");
  try {
    const response = await fetch("products.json");
    if (!response.ok) throw new Error("Failed to load products.json");
    allProducts = await response.json();
    renderProducts(allProducts);
  } catch (error) {
    grid.innerHTML = `<p style="color:#475569;">Unable to load inventory right now. Please call or WhatsApp <strong>99005 64114</strong> for available stock.</p>`;
    console.error(error);
  }
}

function renderProducts(products) {
  const grid = document.getElementById("product-grid");
  if (!products.length) {
    grid.innerHTML = `<p style="color:#475569;">No items found in this category.</p>`;
    return;
  }

  grid.innerHTML = products
    .map((item) => {
      const msg = encodeURIComponent(
        `Hello Neha Computers, I am interested in: ${item.name} (${item.price}). Is it available?`
      );
      const waLink = `https://wa.me/${WHATSAPP_NUMBER}?text=${msg}`;

      return `
        <article class="product-card">
          <div>
            <span class="product-tag">${item.category}</span>
            <h3>${item.name}</h3>
            <p class="product-specs">${item.specs}</p>
          </div>
          <div class="product-footer">
            <span class="price">${item.price}</span>
            <a href="${waLink}" target="_blank" rel="noopener" class="inquire-link">WhatsApp &rarr;</a>
          </div>
        </article>
      `;
    })
    .join("");
}

function setupFilters() {
  const buttons = document.querySelectorAll(".filter-btn");
  buttons.forEach((btn) => {
    btn.addEventListener("click", () => {
      buttons.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");

      const filter = btn.dataset.filter;
      if (filter === "all") {
        renderProducts(allProducts);
      } else {
        const filtered = allProducts.filter((p) => p.category === filter);
        renderProducts(filtered);
      }
    });
  });
}

document.addEventListener("DOMContentLoaded", () => {
  document.getElementById("year").textContent = new Date().getFullYear();
  loadProducts();
  setupFilters();
});
