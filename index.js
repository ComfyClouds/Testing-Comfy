/* ========================================
   COMFY CLOUDS — Homepage JS
   ======================================== */

document.getElementById('header-root').innerHTML =
  renderAnnouncement() + renderHeader({ showSearch: false });

document.getElementById('footer-root').innerHTML = renderFooter();

updateBagUI();
initScrollHandlers();
