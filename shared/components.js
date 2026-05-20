/* ========================================
   COMFY CLOUDS — Shared UI Components
   ======================================== */

function getBasePath() {
  const depth = window.location.pathname.split('/').filter(Boolean).length;
  return depth <= 1 ? './' : '../';
}

function renderAnnouncement() {
  return `
  <div class="announcement-bar">
    <span class="scrolling-text">
      ✦ Free Shipping on orders over 2000 EGP &nbsp;·&nbsp; Use code <strong>COMFY20</strong> for 20% off &nbsp;·&nbsp; Soft as a Cloud, Made in Egypt 🇪🇬 &nbsp;·&nbsp; New Arrivals are here! &nbsp;·&nbsp; ✦ Free Shipping on orders over 2000 EGP &nbsp;·&nbsp; Use code <strong>COMFY20</strong> for 20% off &nbsp;·&nbsp; Soft as a Cloud, Made in Egypt 🇪🇬
    </span>
  </div>`;
}

function renderHeader({ showSearch = false, showFilterBar = false } = {}) {
  const base = getBasePath();
  return `
  <header class="site-header">
    <div class="header-inner">
      <a href="${base}" class="logo-link">
        <span class="logo-text">Comfy Clouds</span>
        <span class="logo-dot"></span>
      </a>
      ${showSearch ? `
      <div class="header-search">
        <i class="fas fa-search search-icon"></i>
        <input type="text" id="shopSearch" placeholder="Search for something soft…" onkeyup="runSearch()">
      </div>` : ''}
      <div class="header-actions">
        <a href="${base}checkout/" class="btn-icon-only" title="View Bag">
          <i class="fas fa-shopping-bag"></i>
          <span class="cart-badge" id="bag-total">0</span>
        </a>
      </div>
    </div>
    ${showFilterBar ? renderFilterBar() : ''}
  </header>`;
}

function renderFilterBar() {
  return `
  <div class="filter-bar">
    <div class="filter-bar-inner">
      <button class="filter-tab active" onclick="setFilter('ALL','ALL',this)">All</button>
      <div class="dropdown">
        <button class="dropbtn" onclick="toggleDropdown(this)">Couples <i class="fas fa-chevron-down" style="font-size:0.6em;margin-left:4px;"></i></button>
        <div class="dropdown-content">
          <a href="javascript:void(0)" onclick="setFilter('COUPLES','T-SHIRT',this)">T-Shirts</a>
          <a href="javascript:void(0)" onclick="setFilter('COUPLES','PANTS',this)">Pants</a>
          <a href="javascript:void(0)" onclick="setFilter('COUPLES','PJS',this)">PJs</a>
          <a href="javascript:void(0)" onclick="setFilter('COUPLES','ALL',this)">All Couples</a>
        </div>
      </div>
      <div class="dropdown">
        <button class="dropbtn" onclick="toggleDropdown(this)">Men <i class="fas fa-chevron-down" style="font-size:0.6em;margin-left:4px;"></i></button>
        <div class="dropdown-content">
          <a href="javascript:void(0)" onclick="setFilter(['MALE','UNISEX'],'T-SHIRT',this)">T-Shirts</a>
          <a href="javascript:void(0)" onclick="setFilter(['MALE','UNISEX'],'PANTS',this)">Pants</a>
          <a href="javascript:void(0)" onclick="setFilter(['MALE','UNISEX'],'PJS',this)">PJs</a>
          <a href="javascript:void(0)" onclick="setFilter(['MALE','UNISEX'],'ALL',this)">All Men</a>
        </div>
      </div>
      <div class="dropdown">
        <button class="dropbtn" onclick="toggleDropdown(this)">Women <i class="fas fa-chevron-down" style="font-size:0.6em;margin-left:4px;"></i></button>
        <div class="dropdown-content">
          <a href="javascript:void(0)" onclick="setFilter(['FEMALE','UNISEX'],'T-SHIRT',this)">Tops</a>
          <a href="javascript:void(0)" onclick="setFilter(['FEMALE','UNISEX'],'PANTS',this)">Pants</a>
          <a href="javascript:void(0)" onclick="setFilter(['FEMALE','UNISEX'],'PJS',this)">PJs</a>
          <a href="javascript:void(0)" onclick="setFilter(['FEMALE','UNISEX'],'ALL',this)">All Women</a>
        </div>
      </div>
    </div>
  </div>`;
}

function renderFooter() {
  const base = getBasePath();
  return `
  <footer class="site-footer">
    <div class="footer-inner">
      <div class="footer-grid">
        <div class="footer-brand">
          <span class="logo-text">Comfy Clouds</span>
          <p>Premium Egyptian-made loungewear designed for<br>your daily dose of comfort.</p>
          <div class="social-row">
            <a href="https://www.instagram.com/comfy_clouds_/" target="_blank" class="social-btn">
              <i class="fab fa-instagram"></i> Instagram
            </a>
            <a href="https://www.tiktok.com/@comfyclouds08?_r=1&_t=ZS-94TVnducWxR" target="_blank" class="social-btn">
              <i class="fab fa-tiktok"></i> TikTok
            </a>
          </div>
        </div>
        <div class="footer-col">
          <h5>Couples</h5>
          <a href="javascript:void(0)" onclick="navigateShop('COUPLES','T-SHIRT')">T-Shirts</a>
          <a href="javascript:void(0)" onclick="navigateShop('COUPLES','PANTS')">Pants</a>
          <a href="javascript:void(0)" onclick="navigateShop('COUPLES','PJS')">PJs</a>
          <a href="javascript:void(0)" onclick="navigateShop('COUPLES','ALL')">View All</a>
        </div>
        <div class="footer-col">
          <h5>Men</h5>
          <a href="javascript:void(0)" onclick="navigateShop('MALE,UNISEX','T-SHIRT')">T-Shirts</a>
          <a href="javascript:void(0)" onclick="navigateShop('MALE,UNISEX','PANTS')">Pants</a>
          <a href="javascript:void(0)" onclick="navigateShop('MALE,UNISEX','PJS')">PJs</a>
          <a href="javascript:void(0)" onclick="navigateShop('MALE,UNISEX','ALL')">View All</a>
        </div>
        <div class="footer-col">
          <h5>Women</h5>
          <a href="javascript:void(0)" onclick="navigateShop('FEMALE,UNISEX','T-SHIRT')">Tops</a>
          <a href="javascript:void(0)" onclick="navigateShop('FEMALE,UNISEX','PANTS')">Pants</a>
          <a href="javascript:void(0)" onclick="navigateShop('FEMALE,UNISEX','PJS')">PJs</a>
          <a href="javascript:void(0)" onclick="navigateShop('FEMALE,UNISEX','ALL')">View All</a>
        </div>
        <div class="footer-col">
          <h5>Support</h5>
          <a href="${base}shipping/">Delivery & Shipping</a>
          <a href="${base}refunds/">Refund Policy</a>
          <a href="${base}terms/">Terms of Service</a>
          <a href="${base}privacy/">Privacy Policy</a>
          <a href="${base}contact-us/">Contact Us</a>
        </div>
      </div>

      <div class="footer-newsletter">
        <div class="newsletter-text">
          <h4>Join the Cloud Club ☁️</h4>
          <p>Subscribe for cozy updates and exclusive offers.</p>
        </div>
        <div class="newsletter-form">
          <input type="email" id="newsletter-email" placeholder="your@email.com">
          <button onclick="subscribeNewsletter()">Subscribe</button>
        </div>
      </div>

      <div class="footer-bottom">
        <p>© 2026 Comfy Clouds. Made in Egypt 🇪🇬</p>
        <p>Soft as a cloud, every single day.</p>
      </div>
    </div>
  </footer>

  <button class="back-to-top" id="backToTop" onclick="window.scrollTo({top:0,behavior:'smooth'})">
    <i class="fas fa-arrow-up"></i>
  </button>

  <div id="toast-container"></div>`;
}

/* ── Shared Utilities ── */
function showToast(message) {
  const container = document.getElementById('toast-container');
  if (!container) return;
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.innerText = message;
  container.appendChild(toast);
  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transition = 'opacity 0.4s';
    setTimeout(() => toast.remove(), 400);
  }, 3000);
}

function updateBagUI() {
  const cart = JSON.parse(localStorage.getItem('comfy_cart')) || [];
  document.querySelectorAll('#bag-total').forEach(el => el.innerText = cart.length);
}

function initScrollHandlers() {
  window.addEventListener('scroll', () => {
    const btn = document.getElementById('backToTop');
    if (btn) btn.classList.toggle('visible', window.scrollY > 300);
  });
}

function navigateShop(gender, cat) {
  const base = getBasePath();
  window.location.href = `${base}main/?gender=${encodeURIComponent(gender)}&cat=${encodeURIComponent(cat)}`;
}

const NEWSLETTER_URL = "https://script.google.com/macros/s/AKfycbxbwp3TJxmLqxHcwbXQfp1o6ok7_M9y6zAr8wyrV63EQ5mEDq1Mj3J7YzNvlf5ay3iXow/exec";

function subscribeNewsletter() {
  const emailField = document.getElementById('newsletter-email');
  const email = emailField ? emailField.value.trim() : '';
  if (!email || !email.includes('@')) return showToast('Please enter a valid email ☁️');

  const btn = document.querySelector('.newsletter-form button');
  if (btn) { btn.innerText = 'Joining…'; btn.disabled = true; }

  const callbackName = 'nl_cb_' + Math.round(100000 * Math.random());
  window[callbackName] = function(data) {
    delete window[callbackName];
    document.body.removeChild(script);
    if (btn) { btn.innerText = 'Subscribe'; btn.disabled = false; }
    showToast(data.status === 'exists' ? 'Already in the club! ☁️' : 'Welcome to the Cloud Club! ✨');
    if (emailField && data.status !== 'exists') emailField.value = '';
  };
  const script = document.createElement('script');
  script.src = `${NEWSLETTER_URL}?email=${encodeURIComponent(email)}&callback=${callbackName}`;
  document.body.appendChild(script);
}
