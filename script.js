const WHATSAPP_NUMBER = "919900564114";
const API_URL = "https://script.google.com/macros/s/AKfycbw1relG7HeQwZ9bXU2n8fZbcAbIu68PdPiuWiZfKiHPPr0pnGiEMknBXPurHDqlVllS/exec";
let allProducts = [];

async function init() {
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  try {
    const response = await fetch(API_URL);
    if (!response.ok) throw new Error("Failed to load products from Google Sheets");
    allProducts = await response.json();

    renderAdBar(allProducts);

    if (document.getElementById("product-grid")) {
      renderProducts(allProducts);
      setupFilters();
    }

    if (document.getElementById("product-detail-container")) {
      renderProductDetail(allProducts);
    }
  } catch (error) {
    console.error(error);
    const grid = document.getElementById("product-grid");
    if (grid) {
      grid.innerHTML = `<p>Unable to load products right now. Please call or WhatsApp <strong>99005 64114</strong>.</p>`;
    }
    const detail = document.getElementById("product-detail-container");
    if (detail) {
      detail.innerHTML = `<p>Unable to load product details right now. Please return to the home page.</p>`;
    }
  }
}

function renderAdBar(products) {
  const adText = document.getElementById("ad-bar-text");
  const adLink = document.getElementById("ad-bar-link");
  if (!adText || !adLink || !products.length) return;

  const latest = products.find((p) => p.latest) || products[0];
  adText.textContent = `NEW ARRIVAL: ${latest.name} — ${latest.price}`;
  adLink.href = `productdetail.html?id=${encodeURIComponent(latest.id)}`;
}

function renderProducts(products) {
  const grid = document.getElementById("product-grid");
  if (!products.length) {
    grid.innerHTML = `<p>No items found in this category.</p>`;
    return;
  }

  grid.innerHTML = products
    .map((item) => {
      const thumb =
        item.images && item.images.length
          ? item.images[0]
          : "https://placehold.co/800x550/111111/FFFFFF?text=Neha+Computers";
      const detailUrl = `productdetail.html?id=${encodeURIComponent(item.id)}`;

      return `
        <a href="${detailUrl}" class="product-card">
          <div class="product-img-wrap">
            <img src="${thumb}" alt="${item.name}" loading="lazy" />
          </div>
          <div class="product-body">
            <div>
              <span class="product-tag">${item.category}</span>
              <h3>${item.name}</h3>
              <p class="product-specs">${item.shortSpecs}</p>
            </div>
            <div class="product-footer">
              <span class="price">${item.price}</span>
              <span class="view-link">View Details &rarr;</span>
            </div>
          </div>
        </a>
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
        renderProducts(allProducts.filter((p) => p.category === filter));
      }
    });
  });
}

function renderProductDetail(products) {
  const container = document.getElementById("product-detail-container");
  const params = new URLSearchParams(window.location.search);
  const productId = params.get("id");
  const product = products.find((p) => p.id === productId);

  if (!product) {
    container.innerHTML = `
      <div>
        <h2>Product not found</h2>
        <p style="margin: 12px 0;">This item may have been sold or removed.</p>
        <a href="index.html#inventory" class="btn btn-primary">Browse Available Stock</a>
      </div>
    `;
    return;
  }

  document.title = `${product.name} | N.A.S. Neha Computers`;

  const images =
    product.images && product.images.length
      ? product.images
      : ["https://placehold.co/800x550/111111/FFFFFF?text=Neha+Computers"];

  const thumbsHtml = images
    .map(
      (imgUrl, index) => `
      <button type="button" class="thumb-btn ${index === 0 ? "active" : ""}" data-src="${imgUrl}">
        <img src="${imgUrl}" alt="${product.name} view ${index + 1}" />
      </button>
    `
    )
    .join("");

  const specsRows = Object.entries(product.details || {})
    .map(
      ([label, value]) => `
      <tr>
        <th>${label}</th>
        <td>${value}</td>
      </tr>
    `
    )
    .join("");

  const waMsg = encodeURIComponent(
    `Hello Neha Computers, I am interested in ${product.name} (${product.price}). Is it available?`
  );
  const waUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${waMsg}`;

  container.innerHTML = `
    <div class="gallery">
      <div class="gallery-main">
        <img id="main-product-image" src="${images[0]}" alt="${product.name}" />
      </div>
      <div class="gallery-thumbs">
        ${thumbsHtml}
      </div>
    </div>

    <div class="detail-info">
      <span class="badge">${product.category.toUpperCase()}</span>
      <h1>${product.name}</h1>
      <div class="detail-price">${product.price}</div>

      <div class="detail-meta">
        <span><strong>Condition:</strong> ${product.condition || "Tested Working"}</span>
        <span><strong>Warranty:</strong> ${product.warranty || "30-Day Store Testing Warranty"}</span>
      </div>

      <p class="detail-desc">${product.description || product.shortSpecs}</p>

      <div class="detail-actions">
        <a href="${waUrl}" target="_blank" rel="noopener" class="btn btn-primary">Buy / Inquire on WhatsApp</a>
        <a href="tel:+919900564114" class="btn btn-outline">Call: 99005 64114</a>
      </div>

      <h3>Full Specifications</h3>
      <table class="spec-table">
        <tbody>
          ${specsRows}
        </tbody>
      </table>
    </div>
  `;

  // Wire up thumbnail image switcher
  const mainImg = document.getElementById("main-product-image");
  const thumbBtns = container.querySelectorAll(".thumb-btn");
  thumbBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      thumbBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      mainImg.src = btn.dataset.src;
    });
  });
}

document.addEventListener("DOMContentLoaded", init);
