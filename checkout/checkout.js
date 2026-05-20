/* ========================================
   COMFY CLOUDS — Checkout Page JS
   All backend logic preserved exactly.
   ======================================== */

const ORDER_URL    = "https://script.google.com/macros/s/AKfycbxOZKl6cH1Fh3L_wJ9qX5SbD5Y5cSzpMmt3qRWiR_MJL-gQRNjWSxRDet0Nh4Eok4SXdA/exec";
const PRODUCTS_URL = "https://script.google.com/macros/s/AKfycbxxZBfTrsKRfKkDmQEVhf0_IZuhtlP-rAOWES-6utFieZ5qnc7iwEJd-Ex--IKQDTc1Yw/exec";

let cart               = JSON.parse(localStorage.getItem('comfy_cart')) || [];
let activePromoCode    = "";
let isFreeShippingCode = false;
let isProcessingOrder  = false; // THE MASTER LOCK

/* ── Inject layout ── */
document.getElementById('header-root').innerHTML =
  renderAnnouncement() + renderHeader({ showSearch: false });
document.getElementById('footer-root').innerHTML = renderFooter();
updateBagUI();
initScrollHandlers();

/* ── Scroll handler (overrides shared one for back-to-top) ── */
window.addEventListener('scroll', function() {
  const btn = document.getElementById('backToTop');
  if (btn) btn.classList.toggle('visible', window.scrollY > 300);
});

/* ── Toast override to use cloud-toast class ── */
function showToast(msg) {
  const container = document.getElementById('toast-container');
  if (!container) return;
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.innerText = msg;
  container.appendChild(toast);
  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transition = 'opacity 0.4s';
    setTimeout(() => toast.remove(), 400);
  }, 3000);
}

/* ── Validate Cart Stock ── */
async function validateCartStock() {
  if (cart.length === 0) return true;
  try {
    const response   = await fetch(PRODUCTS_URL + "?action=getProducts");
    const allProducts = await response.json();
    let itemRemoved  = false;
    let priceChanged = false;

    const validCart = cart.filter(cartItem => {
      const liveProduct = allProducts.find(p => p.Name === cartItem.Name);
      const isHidden    = !liveProduct ||
                          liveProduct.Status === "Hidden" ||
                          liveProduct.Status === "Inactive" ||
                          String(liveProduct.Visible).toUpperCase() === "FALSE";
      if (isHidden) { itemRemoved = true; return false; }

      const livePrice = parseFloat(liveProduct.Price);
      const cartPrice = parseFloat(cartItem.Price);
      if (livePrice !== cartPrice) { cartItem.Price = livePrice; priceChanged = true; }
      return true;
    });

    if (itemRemoved || priceChanged) {
      cart = validCart;
      localStorage.setItem('comfy_cart', JSON.stringify(cart));
      if (itemRemoved)  showToast("Some items are no longer available ⛈️");
      if (priceChanged) showToast("Prices have been updated to latest rates ✨");
      loadCart();
      return false;
    }
    return true;
  } catch (e) { return true; }
}

/* ── Load Cart ── */
function loadCart() {
  const list        = document.getElementById('cart-items');
  const formWrapper = document.getElementById('checkout-form-wrapper');

  if (cart.length === 0) {
    formWrapper.style.display = "none";
    list.innerHTML = `<a href="../main/" class="empty-bag-link">Your bag is floating away…<br>✨ Start Shopping ✨</a>`;
    return;
  }

  formWrapper.style.display = "block";
  list.innerHTML = "";

  cart.forEach((item, index) => {
    const isLimitReached = item.MaxStock && item.Qty >= item.MaxStock;
    const isDisabledStr  = isProcessingOrder ? 'disabled' : '';
    list.innerHTML += `
      <div class="cart-row">
        <img src="${item.Img}" class="cart-img" alt="${item.Name}">
        <div class="cart-details">
          <b>${item.Name}</b><br>
          <small>${item.Size}</small>
        </div>
        <div class="qty-controls">
          <button class="qty-btn" ${isDisabledStr} onclick="changeQty(${index}, -1)">−</button>
          <span>${item.Qty}</span>
          <button class="qty-btn" ${isDisabledStr} onclick="changeQty(${index}, 1)" style="${isLimitReached ? 'opacity:0.3;cursor:not-allowed;' : ''}">+</button>
        </div>
        <button class="remove-btn" ${isDisabledStr} onclick="removeItem(${index})">×</button>
      </div>`;
  });
  updateTotal();
}

function changeQty(index, n) {
  if (isProcessingOrder) return;
  const item = cart[index];
  if (n === 1 && item.MaxStock && item.Qty >= item.MaxStock) {
    showToast(`Only ${item.MaxStock} available! ☁️`);
    return;
  }
  const newQty = item.Qty + n;
  if (newQty > 0) { item.Qty = newQty; saveAndReload(); }
}

function removeItem(index) {
  if (isProcessingOrder) return;
  cart.splice(index, 1);
  saveAndReload();
}

function saveAndReload() {
  localStorage.setItem('comfy_cart', JSON.stringify(cart));
  loadCart();
  updateBagUI();
}

/* ── Promo ── */
function applyPromo() {
  if (isProcessingOrder) return;
  const inputCode = document.getElementById('c-promo').value.trim().toLowerCase();
  if (!inputCode) {
    activePromoCode    = "";
    isFreeShippingCode = false;
    updateTotal();
    return;
  }
  let foundMatch        = false;
  let localFreeShipping = false;
  cart.forEach(item => {
    if (item.Promo) {
      const promoStr     = String(item.Promo).toLowerCase();
      const promoOptions = promoStr.split(',').map(p => p.trim());
      promoOptions.forEach(option => {
        if (option.includes(':')) {
          const parts = option.split(':');
          if (parts[0].trim() === inputCode) {
            foundMatch = true;
            if (parts[1].trim() === 'free') localFreeShipping = true;
          }
        } else if (option.includes('-')) {
          const parts = option.split('-');
          if (parts[0].trim() === inputCode) foundMatch = true;
        }
      });
    }
  });
  if (foundMatch) {
    activePromoCode    = inputCode;
    isFreeShippingCode = localFreeShipping;
    showToast("Promo Applied! ✨");
  } else {
    activePromoCode    = "";
    isFreeShippingCode = false;
    showToast("Invalid Code ⛈️");
  }
  updateTotal();
}

/* ── Metro toggle ── */
function toggleMetroOptions() {
  const city      = document.getElementById('c-city').value;
  const metroField = document.getElementById('metro-field');
  const addrInput = document.getElementById('c-addr');
  if (city === "Metro") {
    metroField.style.display = "block";
    addrInput.placeholder    = "Additional details (Optional)";
  } else {
    metroField.style.display = "none";
    addrInput.placeholder    = "Detailed Address";
  }
}

/* ── Update Total ── */
function updateTotal() {
  if (cart.length === 0) return;
  let subtotal     = 0;
  let totalDiscount = 0;
  const currentCode = activePromoCode.toLowerCase();

  cart.forEach(item => {
    let itemPrice = parseFloat(item.Price) || 0;
    let itemTotal = itemPrice * item.Qty;
    subtotal += itemTotal;
    if (currentCode && item.Promo) {
      const promoStr     = String(item.Promo).toLowerCase();
      const promoOptions = promoStr.split(',').map(p => p.trim());
      promoOptions.forEach(option => {
        if (option.includes(':')) {
          const parts = option.split(':');
          if (parts[0].trim() === currentCode && parts[1].trim() !== 'free') {
            let discVal = parseFloat(parts[1].trim());
            if (discVal >= 1) discVal = discVal / 100;
            totalDiscount += (itemTotal * discVal);
          }
        } else if (option.includes('-')) {
          const parts = option.split('-');
          if (parts[0].trim() === currentCode) totalDiscount += (parseFloat(parts[1].trim()) * item.Qty);
        }
      });
    }
  });

  const city = document.getElementById('c-city').value;
  let deliveryFee = 0;
  if (city === "Cairo" || city === "Giza") deliveryFee = 60;
  else if (["Helwan","Kerdasa","Al Saf","Al Ayat"].includes(city)) deliveryFee = 65;
  else if (["Damietta","Gharbia","Beheira","Dakahlia","Qalyubia","Sharqia","Alexandria","Kafr El Sheikh","Monufia"].includes(city)) deliveryFee = 70;
  else if (["Fayum","Beni Suef","Minya","Assiut","Sohag","Qena","Luxor"].includes(city)) deliveryFee = 90;
  else if (city === "Al Wadi Al Gadid") deliveryFee = 100;
  else if (city === "North & South Sinai") deliveryFee = 130;
  else if (city === "Metro") deliveryFee = 35;

  const discountedSubtotal = subtotal - totalDiscount;

  if (discountedSubtotal >= 2000 || isFreeShippingCode) {
    deliveryFee = 0;
    const deliveryVal = document.getElementById('delivery-val');
    if (deliveryVal) deliveryVal.innerText = "Free ✨";
    const deliveryInfo = document.getElementById('delivery-label');
    if (deliveryInfo) deliveryInfo.innerText = "Delivery";
  } else if (city) {
    const locText   = city === "Metro"
      ? (document.getElementById('metro-stations').value || "Metro Station")
      : city;
    const deliveryVal = document.getElementById('delivery-val');
    if (deliveryVal) deliveryVal.innerText = `${deliveryFee} EGP`;
    const deliveryInfo = document.getElementById('delivery-label');
    if (deliveryInfo) deliveryInfo.innerText = `Delivery to ${locText}`;
  } else {
    const deliveryVal = document.getElementById('delivery-val');
    if (deliveryVal) deliveryVal.innerText = "Select city";
  }

  const finalVal = Math.max(0, discountedSubtotal + deliveryFee);
  document.getElementById('final-total').innerText = Math.round(finalVal);

  const subtotalDisplay = document.getElementById('subtotal-display');
  if (subtotalDisplay) subtotalDisplay.innerText = `${Math.round(discountedSubtotal)} EGP`;
}

/* ── Lockout ── */
function setLockout(state) {
  isProcessingOrder = state;
  const area = document.getElementById('main-checkout-area');
  if (state) {
    area.classList.add('processing-lock');
    document.querySelectorAll('input, select, button').forEach(el => el.disabled = true);
    const back = document.getElementById('back-to-shop');
    if (back) { back.style.pointerEvents = "none"; back.style.opacity = "0.5"; }
  } else {
    area.classList.remove('processing-lock');
    document.querySelectorAll('input, select, button').forEach(el => el.disabled = false);
    const back = document.getElementById('back-to-shop');
    if (back) { back.style.pointerEvents = "auto"; back.style.opacity = "1"; }
  }
  loadCart();
}

/* ── Place Order ── */
async function placeOrder() {
  if (isProcessingOrder) return;

  const name        = document.getElementById('c-name').value.trim();
  const phone       = document.getElementById('c-phone').value.trim();
  const city        = document.getElementById('c-city').value;
  const metroStation = document.getElementById('metro-stations').value;
  const addr        = document.getElementById('c-addr').value.trim();
  const total       = document.getElementById('final-total').innerText;
  const btn         = document.getElementById('submit-order-btn');

  if (!/^[a-zA-Z\s\u0600-\u06FF]{3,40}$/.test(name)) { showToast("Invalid Name"); return; }
  if (!/^01[0-2,5]{1}[0-9]{8}$/.test(phone))         { showToast("Check Phone number"); return; }
  if (city === "Metro" && !metroStation)               { showToast("Select a Metro station"); return; }
  if (city !== "Metro" && (!city || addr.length < 5))  { showToast("Check address"); return; }

  setLockout(true);
  btn.innerHTML = '<span>Verifying Bag…</span>';

  const isBagValid = await validateCartStock();
  if (!isBagValid) {
    setLockout(false);
    btn.innerHTML = '<span>Complete Order</span><i class="fas fa-arrow-right"></i>';
    return;
  }

  btn.innerHTML = '<span>Sending Order…</span>';

  const orderId  = "CC-" + Math.random().toString(36).substr(2, 5).toUpperCase();
  const fullAddr = (city === "Metro")
    ? `METRO: ${metroStation} Station, ${addr}`
    : `${city}, ${addr}`;
  const itemsList = cart.map(i => `- ${i.Qty}x ${i.Name} (${i.Size})`).join('\n');

  try {
    await fetch(ORDER_URL, {
      method:  'POST',
      mode:    'no-cors',
      headers: { 'Content-Type': 'text/plain' },
      body: JSON.stringify({
        orderId, name, phone,
        address: fullAddr,
        items:   itemsList,
        promo:   activePromoCode.toUpperCase() || "None",
        total
      })
    });
    localStorage.removeItem('comfy_cart');
    window.location.href = "../thank-you/";
  } catch (e) {
    showToast("Network error. Try again.");
    setLockout(false);
    btn.innerHTML = '<span>Complete Order</span><i class="fas fa-arrow-right"></i>';
  }
}

/* ── Start ── */
loadCart();
