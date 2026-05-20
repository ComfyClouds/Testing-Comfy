/* ========================================
   COMFY CLOUDS — Shop Page JS
   All backend logic preserved exactly.
   ======================================== */

const SCRIPT_URL = "https://script.google.com/macros/s/AKfycbzsc-LQJwIFX_LVhHd2olYG9RJ-1Ln3RSxWXnAntQFBDkgWzApnuoT68uPFE9cK8pc2OQ/exec";

let productsDatabase = [];

/* ── Inject layout ── */
document.getElementById('header-root').innerHTML =
  renderAnnouncement() + renderHeader({ showSearch: true, showFilterBar: true });
document.getElementById('footer-root').innerHTML = renderFooter();

updateBagUI();
initScrollHandlers();

/* ── Handle URL params for filter links from other pages ── */
(function applyUrlFilter() {
  const params = new URLSearchParams(window.location.search);
  const gender = params.get('gender');
  const cat    = params.get('cat');
  if (gender && cat) {
    // Will run after initShop populates the DB
    window._pendingFilter = { gender: gender.includes(',') ? gender.split(',') : gender, cat };
  }
})();

/* ── 1. Initialize Shop ── */
async function initShop() {
  try {
    const response = await fetch(SCRIPT_URL);
    productsDatabase = await response.json();
    if (window._pendingFilter) {
      const { gender, cat } = window._pendingFilter;
      setFilter(gender, cat, null);
    } else {
      render(productsDatabase);
    }
    updateBagUI();
  } catch (err) {
    const loadingEl = document.getElementById('loading');
    if (loadingEl) {
      loadingEl.innerHTML = '<p style="color:var(--text-muted)">Refresh to clear the fog. 🌧️</p>';
    }
  }
}

/* ── 2. Dropdown toggle ── */
function toggleDropdown(btn) {
  const parent = btn.parentElement;
  const wasOpen = parent.classList.contains('show');
  document.querySelectorAll('.dropdown').forEach(d => d.classList.remove('show'));
  if (!wasOpen) parent.classList.add('show');
}
window.addEventListener('click', function(e) {
  if (!e.target.closest('.dropdown')) {
    document.querySelectorAll('.dropdown').forEach(d => d.classList.remove('show'));
  }
});

/* ── 3. Create Product Card ── */
function createProductCard(p, isScroller = false) {
  const imgs = p.Img.split(',');
  const sale = p["Sale Price"];
  const isSale = sale && sale !== "" && sale < p.Price;
  let badge = '';
  if (isSale) badge = '<div class="badge badge-sale">SALE</div>';
  else if (String(p.New).toUpperCase() === "TRUE") badge = '<div class="badge badge-new">NEW</div>';

  const card = document.createElement('div');
  card.className = isScroller ? 'p-card scroller-card' : 'p-card';
  card.onclick = () => window.location.href = `../product/?id=${p.ID}`;
  card.innerHTML = `
    ${badge}
    <div class="img-box">
      <img src="${imgs[0].trim()}" class="display-img primary-img" loading="lazy" alt="${p.Name}">
      <img src="${(imgs[1] || imgs[0]).trim()}" class="display-img secondary-img" loading="lazy" alt="${p.Name}">
    </div>
    <div class="p-info">
      <h3>${p.Name}</h3>
      <div class="p-price-row">
        ${isSale ? `<span class="old-price">${p.Price} EGP</span>` : ''}
        <span class="new-price">${isSale ? sale : p.Price} EGP</span>
      </div>
    </div>
  `;
  return card;
}

/* ── 4. Scroller arrow ── */
function scrollArr(amount) {
  const scroller = document.getElementById('new-scroller');
  const maxScrollLeft = scroller.scrollWidth - scroller.clientWidth;
  if (amount > 0 && scroller.scrollLeft >= maxScrollLeft - 10) {
    scroller.scrollTo({ left: 0, behavior: 'smooth' });
  } else if (amount < 0 && scroller.scrollLeft <= 10) {
    scroller.scrollTo({ left: maxScrollLeft, behavior: 'smooth' });
  } else {
    scroller.scrollBy({ left: amount, behavior: 'smooth' });
  }
}

/* ── 5. Render ── */
function render(items) {
  const grid       = document.getElementById('main-grid');
  const newScroller = document.getElementById('new-scroller');
  const loading     = document.getElementById('loading');

  if (loading) loading.style.display = 'none';
  grid.innerHTML = '';
  newScroller.innerHTML = '';

  if (items.length === 0) {
    grid.innerHTML = `
      <div class="no-results">
        <h3>No clouds found here…</h3>
        <p>Try a different filter or search term.</p>
      </div>`;
    return;
  }

  let hasNewItems = false;
  items.forEach(p => {
    if (String(p.Visible).toUpperCase() !== "TRUE") return;
    grid.appendChild(createProductCard(p));
    if (String(p.New).toUpperCase() === "TRUE") {
      newScroller.appendChild(createProductCard(p, true));
      hasNewItems = true;
    }
  });
  document.getElementById('new-arrivals-section').style.display = hasNewItems ? 'block' : 'none';
}

/* ── 6. Search ── */
function runSearch() {
  const query = document.getElementById('shopSearch').value.toLowerCase();
  document.querySelectorAll('.filter-tab, .dropbtn').forEach(t => t.classList.remove('active'));
  if (query.trim() === "") {
    document.querySelector('.filter-tab').classList.add('active');
    render(productsDatabase);
    return;
  }
  const results = productsDatabase.filter(p => {
    const name     = String(p.Name).toLowerCase();
    const category = String(p.Category).toLowerCase();
    return name.includes(query) || category.includes(query);
  });
  render(results);
}

/* ── 7. Filter ── */
function setFilter(allowedGenders, category, element) {
  document.querySelectorAll('.filter-tab, .dropbtn').forEach(t => t.classList.remove('active'));
  if (element) {
    if (element.classList.contains('filter-tab')) {
      element.classList.add('active');
    } else {
      const dropdown = element.closest('.dropdown');
      if (dropdown) {
        const dropbtn = dropdown.querySelector('.dropbtn');
        if (dropbtn) dropbtn.classList.add('active');
      }
    }
  }

  const scrollerSection = document.getElementById('new-arrivals-section');
  const videoBanner     = document.getElementById('video-banner');
  const sectionHeader   = document.getElementById('shop-section-header');
  const gridTitle       = document.getElementById('grid-title');

  if (allowedGenders === 'ALL') {
    render(productsDatabase);
    scrollerSection.style.display = 'block';
    if (videoBanner) videoBanner.style.display = 'block';
    if (sectionHeader) sectionHeader.style.display = 'none';
  } else {
    scrollerSection.style.display = 'none';
    if (videoBanner) videoBanner.style.display = 'none';
    if (sectionHeader) sectionHeader.style.display = 'block';
    if (gridTitle) {
      const gLabel = Array.isArray(allowedGenders)
        ? allowedGenders[0].charAt(0) + allowedGenders[0].slice(1).toLowerCase()
        : allowedGenders.charAt(0) + allowedGenders.slice(1).toLowerCase();
      gridTitle.innerText = `${gLabel}${category !== 'ALL' ? ' — ' + category : ''}`;
    }

    const filtered = productsDatabase.filter(p => {
      const itemGender   = String(p.Gender).toUpperCase();
      const itemCategory = String(p.Category).toUpperCase();
      const genderMatch  = Array.isArray(allowedGenders)
        ? allowedGenders.some(g => g.toUpperCase() === itemGender)
        : allowedGenders.toUpperCase() === itemGender;
      const categoryMatch = (category === 'ALL') || itemCategory.includes(category.toUpperCase());
      return genderMatch && categoryMatch;
    });
    render(filtered);
  }

  document.querySelectorAll('.dropdown').forEach(d => d.classList.remove('show'));
  const grid = document.getElementById('main-grid');
  window.scrollTo({ top: grid.offsetTop - 140, behavior: 'smooth' });
}

/* ── Start ── */
initShop();
