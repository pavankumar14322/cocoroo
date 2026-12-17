export function renderNavigation() {
  const header = document.querySelector("#site-header");
  if (header) header.innerHTML = `
    <header class="site-header"><div class="header-inner">
      <a class="brand" href="index.html" aria-label="COCOROO home"><span class="brand-mark">C</span><span>COCOROO<small class="tagline">Every Creature. Every Sound. One World.</small></span></a>
      <div class="search-wrap"><input id="global-search" type="search" placeholder="Search Hens, Birds, Breeds..." aria-label="Search Hens, Birds, Breeds"></div>
      <button class="mobile-toggle" type="button" aria-label="Toggle menu" aria-expanded="false">☰</button>
      <nav class="main-nav" aria-label="Main navigation"><a href="categories.html">Categories</a><a href="hens.html">Hens</a><a href="birds.html">Birds</a><a href="about.html">About</a><a href="contact.html">Contact</a><a href="login.html">Login / Register</a></nav>
      <div class="header-actions"><a class="icon-link" href="wishlist.html" aria-label="Mee Wishlist">♡</a><a class="button button-small login-action" href="login.html">Login</a></div>
    </div></header>`;
  const footer = document.querySelector("#site-footer");
  if (footer) footer.innerHTML = `
    <footer class="site-footer"><div class="footer-inner">
      <div><a class="brand" href="index.html"><span class="brand-mark">C</span><span style="color:white">COCOROO</span></a><p style="margin-top:16px">Every Creature. Every Sound. One World.<br>A marketplace for hens and permitted birds.</p><div class="demo-note">Preview mode: sample listings are for display only, not live seller offers.</div></div>
      <div><h3>Explore</h3><div class="footer-links"><a href="hens.html">Hens</a><a href="birds.html">Birds</a><a href="categories.html">Categories</a><a href="wishlist.html">Mee Wishlist</a></div></div>
      <div><h3>Information</h3><div class="footer-links"><a href="about.html">About COCOROO</a><a href="contact.html">Contact</a><a href="privacy.html">Privacy</a><a href="terms.html">Terms &amp; safety</a></div></div>
    </div><div class="copyright">© ${new Date().getFullYear()} COCOROO. No online payments. Inspect products in person and pay only at physical pickup if agreed with the seller.</div></footer>`;
  const bottom = document.querySelector(".bottom-nav");
  if (bottom) bottom.innerHTML = `<a href="index.html"><span>⌂</span>Home</a><a href="categories.html"><span>▦</span>Browse</a><a href="wishlist.html"><span>♡</span>Wishlist</a><a href="dashboard.html"><span>◎</span>Account</a>`;
  const toggle = document.querySelector(".mobile-toggle");
  toggle?.addEventListener("click",() => {
    const nav = document.querySelector(".main-nav");
    const open = nav.classList.toggle("open");
    toggle.setAttribute("aria-expanded",String(open));
  });
  document.querySelector("#global-search")?.addEventListener("keydown",event => {
    if (event.key === "Enter" && event.currentTarget.value.trim()) {
      location.href=`categories.html?q=${encodeURIComponent(event.currentTarget.value.trim())}`;
    }
  });
}
