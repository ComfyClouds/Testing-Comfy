/* ========================================
   COMFY CLOUDS — Product Page JS
   All backend logic preserved exactly.
   ======================================== */

const SCRIPT_URL = "https://script.google.com/macros/s/AKfycbzsc-LQJwIFX_LVhHd2olYG9RJ-1Ln3RSxWXnAntQFBDkgWzApnuoT68uPFE9cK8pc2OQ/exec";

const urlParams   = new URLSearchParams(window.location.search);
const productID   = urlParams.get('id');

let currentProduct  = null;
let selectedSize    = null;
let selectedSizeHim = null;
let selectedSizeHer = null;
let currentQty      = 1;
let availableStock  = 0;
let isCouplesProduct = false;

/* ── Inject layout ── */
document.getElementById('header-root').innerHTML =
  renderAnnouncement() + renderHeader({ showSearch: false });
document.getElementById('footer-root').innerHTML = renderFooter();
updateBagUI();
initScrollHandlers();

/* ── Load Product ── */
async function loadProduct() {
  try {
    const res  = await fetch(SCRIPT_URL);
    const data = await res.json();
    currentProduct = data.find(p => String(p.ID) === productID);
    if (!currentProduct) return;

    document.title = `${currentProduct.Name} | Comfy Clouds`;
    const bcName = document.getElementById('bc-name');
    if (bcName) bcName.innerText = currentProduct.Name;

    document.getElementById('content').style.display = 'flex';
    document.getElementById('related-section').style.display = 'block';

    document.getElementById('p-name').innerText  = currentProduct.Name;
    document.getElementById('p-price').innerText = (currentProduct["Sale Price"] || currentProduct.Price) + " EGP";
    const matEl = document.getElementById('p-material');
    if (currentProduct.Material) {
      matEl.innerText = '✦ ' + currentProduct.Material;
    }
    document.getElementById('p-desc').innerText = currentProduct.Description || "Extra soft and perfect for your daily comfort.";

    const imgList = currentProduct.Img.split(',');
    const mainImg = document.getElementById('p-img');
    mainImg.src = imgList[0].trim();
    mainImg.alt = currentProduct.Name;

    const thumbContainer = document.getElementById('thumb-container');
    imgList.forEach((url, index) => {
      const img       = document.createElement('img');
      img.src         = url.trim();
      img.alt         = currentProduct.Name;
      img.className   = `thumb ${index === 0 ? 'active' : ''}`;
      img.onclick     = () => {
        document.getElementById('p-img').src = url.trim();
        document.querySelectorAll('.thumb').forEach(t => t.classList.remove('active'));
        img.classList.add('active');
      };
      thumbContainer.appendChild(img);
    });

    const container = document.getElementById('size-options');
    const cat = String(currentProduct.Category).toUpperCase();
    const gen = String(currentProduct.Gender).toUpperCase();
    isCouplesProduct = gen.includes("COUPLES");

    let sizes = (cat.includes("SHOE"))
      ? (gen === "MALE" ? ["39","40","41","42","43","44","45"] : ["36","37","38","39","40","41"])
      : ["S","M","L","XL","XXL"];

    if (isCouplesProduct) {
      document.getElementById('size-label').innerText = "Pick your set sizes:";
      createSizeGrid("Him", "him-grid", sizes, container);
      createSizeGrid("Her", "her-grid", sizes, container);
    } else {
      createSizeGrid(null, "std-grid", sizes, container);
    }

    loadRelated(data, currentProduct.Category);
  } catch (e) { console.log(e); }
}

function createSizeGrid(label, gridId, sizes, parent) {
  if (label) {
    const labelEl       = document.createElement('span');
    labelEl.className   = 'size-group-label';
    labelEl.innerText   = `For ${label}:`;
    parent.appendChild(labelEl);
  }

  const grid      = document.createElement('div');
  grid.className  = label ? 'size-grid couples-grid' : 'size-grid';
  grid.id         = gridId;

  sizes.forEach(sz => {
    const stockValue = parseInt(currentProduct[sz]) || 0;
    const btn        = document.createElement('button');
    btn.className    = 'size-btn';
    btn.innerText    = sz;

    if (stockValue <= 0) {
      btn.disabled = true;
    } else {
      btn.onclick = () => {
        grid.querySelectorAll('.size-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        if (gridId === "him-grid")  selectedSizeHim = sz;
        else if (gridId === "her-grid") selectedSizeHer = sz;
        else selectedSize = sz;
        updateStockCalculation();
        resetQty();
      };
    }
    grid.appendChild(btn);
  });
  parent.appendChild(grid);
}

function updateStockCalculation() {
  let stock = 0;
  if (isCouplesProduct) {
    if (selectedSizeHim && selectedSizeHer) {
      stock = Math.min(parseInt(currentProduct[selectedSizeHim]), parseInt(currentProduct[selectedSizeHer]));
    }
  } else if (selectedSize) {
    stock = parseInt(currentProduct[selectedSize]);
  }
  availableStock = stock;
  const warn = document.getElementById('stock-warn');
  warn.innerText = (stock > 0 && stock < 5) ? `🔥 Only ${stock} left in this combination!` : "";
}

function resetQty() {
  currentQty = 1;
  document.getElementById('qty-val').innerText = 1;
}

function handleAddToCart() {
  if (isCouplesProduct && (!selectedSizeHim || !selectedSizeHer)) {
    return showToast("Please select sizes for both Him and Her!");
  }
  if (!isCouplesProduct && !selectedSize) {
    return showToast("Please select a size first!");
  }
  addToCartLogic();
  const btn = document.getElementById('add-btn');
  btn.classList.add('success');
  updateBagUI();
  setTimeout(() => btn.classList.remove('success'), 2000);
}

function addToCartLogic() {
  let cart = JSON.parse(localStorage.getItem('comfy_cart')) || [];
  const displaySize = isCouplesProduct
    ? `Him: ${selectedSizeHim} | Her: ${selectedSizeHer}`
    : selectedSize;

  const existingItem = cart.find(item =>
    item.Name === currentProduct.Name && item.Size === displaySize
  );

  if (existingItem) {
    existingItem.Qty = Math.min(existingItem.Qty + currentQty, availableStock);
  } else {
    cart.push({
      cartId:   Date.now(),
      Name:     currentProduct.Name,
      Size:     displaySize,
      Qty:      currentQty,
      MaxStock: availableStock,
      Price:    parseFloat(currentProduct["Sale Price"] || currentProduct.Price),
      Img:      document.getElementById('p-img').src,
      Promo:    currentProduct.Promo || ""
    });
  }
  localStorage.setItem('comfy_cart', JSON.stringify(cart));
}

function loadRelated(all, cat) {
  const grid = document.getElementById('related-grid');
  let sameCat = all.filter(p =>
    p.Category === cat &&
    String(p.ID) !== productID &&
    String(p.Visible).toUpperCase() === "TRUE"
  );
  let finalSelection = sameCat.sort(() => 0.5 - Math.random()).slice(0, 4);
  grid.innerHTML = '';
  finalSelection.forEach(p => {
    const card = document.createElement('a');
    card.href  = `../product/?id=${p.ID}`;
    card.className = 'related-card';
    card.innerHTML = `
      <img src="${p.Img.split(',')[0].trim()}" alt="${p.Name}" loading="lazy">
      <div class="related-card-info">
        <h3>${p.Name}</h3>
        <p>${p["Sale Price"] || p.Price} EGP</p>
      </div>
    `;
    grid.appendChild(card);
  });
}

function updateQty(n) {
  if (isCouplesProduct && (!selectedSizeHim || !selectedSizeHer)) return;
  if (!isCouplesProduct && !selectedSize) return;
  const next = currentQty + n;
  if (next >= 1 && next <= availableStock) {
    currentQty = next;
    document.getElementById('qty-val').innerText = currentQty;
  }
}

function buyNow() {
  if (isCouplesProduct && (!selectedSizeHim || !selectedSizeHer)) return showToast("Select both sizes first!");
  if (!isCouplesProduct && !selectedSize) return showToast("Select a size first!");
  handleAddToCart();
  window.location.href = "../checkout/";
}

loadProduct();
