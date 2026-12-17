import {renderNavigation} from "./navigation.js";
import {demoProducts,getProducts,hensCategories,birdsCategories,money} from "./products.js";
import {searchProducts} from "./search.js";
import {getWishlist,getSavedWishlist,toggleWishlist} from "./wishlist.js";
import {enquireProduct,enquireSeller} from "./whatsapp.js";
import {registerCustomer,signInCustomer,sendPasswordReset,signOut,sendPhoneCode} from "./auth.js";
import {requireCustomer,saveProfile,getCustomerProfile,saveAddress,getPrivateAddress,submitEnquiry,deleteAccount} from "./customer.js";
import {adminSignIn,requireAdmin,saveProduct,archiveProduct,publishProduct,archiveBanner,listAdminDocs,updateEnquiryStatus,savePublicSettings,uploadAdminFiles,saveBanner,saveCategories,recordActivity} from "./admin.js";

const $ = (selector,root=document) => root.querySelector(selector);
const escapeHTML = value => String(value??"").replace(/[&<>"']/g,char=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));
let productIndex = new Map(demoProducts.map(product=>[product.id,product]));
function toast(message,error=false){const el=$(".toast")||document.body.appendChild(Object.assign(document.createElement("div"),{className:"toast"}));el.textContent=message;el.classList.toggle("error",error);el.classList.add("show");setTimeout(()=>el.classList.remove("show"),3000)}
window.addEventListener("cocoroo:toast",event=>toast(event.detail.message,event.detail.error));
function card(product){
  const saved=getWishlist().includes(product.id);
  const image=product.image||product.imageUrls?.[0]||"assets/images/hen.svg";
  return `<article class="product-card"><img class="product-image" loading="lazy" src="${escapeHTML(image)}" alt="${escapeHTML(product.name)}"><button class="wish-button" data-wish="${escapeHTML(product.id)}" aria-label="Add ${escapeHTML(product.name)} to wishlist" aria-pressed="${saved}">${saved?"♥":"♡"}</button><div class="product-info"><span class="product-category">${escapeHTML(product.category)}</span><h3>${escapeHTML(product.name)}</h3><div class="card-location">⌖ ${escapeHTML(product.location||"Location not specified")}</div><div class="price">${money(product.price)}</div><span class="availability">${product.available===false?"Unavailable":"Availability to confirm"}</span><div class="card-actions"><a class="button button-small" href="product.html?id=${encodeURIComponent(product.id)}">Details Chudandi</a><button class="button button-small button-outline" data-enquire="${escapeHTML(product.id)}">WhatsApp Enquiry</button></div></div></article>`;
}
function cards(products){return `<div class="product-grid">${products.map(card).join("")||"<p>No listings match your search yet.</p>"}</div>`}
function listingSection(title,subtitle,products){
  return `<section class="section"><div class="section-heading"><div><p class="eyebrow">Explore COCOROO</p><h2>${title}</h2><p>${subtitle}</p></div></div>${cards(products)}</section>`;
}
function categoryCards(){return `<div class="category-grid">${[...hensCategories.map(name=>({name,type:"Hens",image:"assets/images/hen.svg"})),...birdsCategories.map(name=>({name,type:"Birds",image:name==="Ducks"?"assets/images/duck.svg":"assets/images/bird.svg"}))].map(item=>`<a class="category-card" href="${item.type.toLowerCase()}.html?category=${encodeURIComponent(item.name)}"><img loading="lazy" src="${item.image}" alt="${item.name}"><div><h3>${item.name}</h3><p>${item.type} listings</p></div></a>`).join("")}</div>`}
function demoNote(){return `<div class="demo-note"><strong>Preview demo data:</strong> These illustrative sample listings are not live listings. Availability, price, location, and seller information are not real.</div>`}
function pageHero(title,subtitle=""){return `<section class="page-hero"><div><h1>${title}</h1>${subtitle?`<p>${subtitle}</p>`:""}</div></section>`}
function setContent(html){$("#page-content").innerHTML=html}
function attachCards(){
  document.querySelectorAll("[data-wish]").forEach(button=>button.addEventListener("click",async()=>{
    try{await toggleWishlist(button.dataset.wish);const saved=getWishlist().includes(button.dataset.wish);button.setAttribute("aria-pressed",String(saved));button.textContent=saved?"♥":"♡";toast(saved?"Added to Mee Wishlist":"Removed from Mee Wishlist")}
    catch(error){toast(error.message,true)}
  }));
  document.querySelectorAll("[data-enquire]").forEach(button=>button.addEventListener("click",async()=>{
    const listing=productIndex.get(button.dataset.enquire);
    if(listing) await enquireProduct(listing);
  }));
}
async function loadListings(){
  try{return await getProducts()}catch(error){toast("Could not load published listings. Please try again later.",true);console.error(error);return {products:[],demo:false}}
}
async function renderHome(){
  const {products,demo}=await loadListings();
  productIndex=new Map(products.map(product=>[product.id,product]));
  await getSavedWishlist();
  setContent(`<section class="hero"><p class="eyebrow">Every Creature. Every Sound. One World.</p><h1>Mee Favourite Hens &amp; Birds Ikkade!</h1><p>Browse local listings, compare details, and talk directly with the seller.</p><a class="button button-light" href="categories.html">Explore listings <span>→</span></a></section><section class="section"><div class="section-heading"><div><p class="eyebrow">Explore</p><h2>Find your flock</h2><p>Only hens and permitted birds.</p></div><a class="text-link" href="categories.html">All categories →</a></div>${categoryCards()}</section><section class="section" style="background:#f8faf7;max-width:none"><div style="max-width:1170px;margin:auto"><div class="section-heading"><div><p class="eyebrow">Fresh finds</p><h2>Latest listings</h2><p>See details and contact sellers directly.</p></div><a class="text-link" href="categories.html">Browse all →</a></div>${demo?demoNote():""}${cards(products.slice(0,4))}</div></section>${listingSection("Featured hens","Browse hens listed in the marketplace.",products.filter(item=>item.type==="hens").slice(0,4))}${listingSection("Featured birds","Bird listings are subject to local permits and regulations.",products.filter(item=>item.type==="birds").slice(0,4))}${listingSection("Popular products","Explore more hen and permitted bird listings.",products.slice(0,4))}<section class="section"><div class="section-heading"><div><p class="eyebrow">For sellers</p><h2>Ready to list your birds?</h2><p>Talk to our team to learn how to list your hens or permitted birds.</p></div><button class="button" id="seller-enquiry">Mee Listing Kosam WhatsApp Cheyyandi</button></div><div class="notice">No online payment or advance collection. Inspect the product personally and pay only at physical pickup if agreed with the seller.</div></section>`);
  $("#seller-enquiry")?.addEventListener("click",enquireSeller);
  attachCards();
}
async function renderListing(type){
  const {products,demo}=await loadListings();
  productIndex=new Map(products.map(product=>[product.id,product]));
  await getSavedWishlist();
  const params=new URLSearchParams(location.search);
  const all=type==="categories"?products:products.filter(item=>item.type===type);
  const q=params.get("q")||"";
  const filtered=searchProducts(all,q).filter(item=>!params.get("category")||item.category===params.get("category"));
  const title=type==="categories"?"Hens & Birds Marketplace":type==="hens"?"Hens for sale":"Birds marketplace";
  setContent(`${pageHero(title,"Mee Favourite Hens & Birds Ikkade! Browse by category, location, and listing details.")}<main class="content">${demo?demoNote():""}<div class="filters"><input id="listing-search" type="search" placeholder="Search Hens, Birds, Breeds..." value="${escapeHTML(q)}" aria-label="Filter listings"><select id="category-filter" aria-label="Filter category"><option value="">All categories</option>${(type==="birds"?birdsCategories:type==="hens"?hensCategories:[...hensCategories,...birdsCategories]).map(name=>`<option ${params.get("category")===name?"selected":""}>${name}</option>`).join("")}</select></div>${cards(filtered)}</main>`);
  $("#listing-search").addEventListener("input",event=>{const result=searchProducts(all,event.target.value);document.querySelector(".product-grid").innerHTML=result.map(card).join("")||"<p>No matching listings.</p>";attachCards()});
  $("#category-filter").addEventListener("change",event=>{const url=new URL(location.href);if(event.target.value)url.searchParams.set("category",event.target.value);else url.searchParams.delete("category");location.href=url});
  attachCards();
}
async function renderProduct(){
  const id=new URLSearchParams(location.search).get("id");
  let {products,demo}=await loadListings();
  let product=products.find(item=>item.id===id);
  if(!product){setContent(`${pageHero("Listing not found","This listing may have been removed or the product link is incorrect.")}<div class="content"><a class="button" href="categories.html">Browse listings</a></div>`);return}
  const image=product.image||product.imageUrls?.[0]||"assets/images/hen.svg";
  const video=product.videoUrl?`<video controls preload="metadata" style="width:100%;margin-top:16px;border-radius:16px" src="${escapeHTML(product.videoUrl)}">Your browser does not support video.</video>`:"";
  const gallery=product.imageUrls?.length?product.imageUrls:[image];
  setContent(`${pageHero(product.name,product.category)}<main class="content">${demo?demoNote():""}<section class="product-detail"><div><img src="${escapeHTML(image)}" alt="${escapeHTML(product.name)}">${video}<div class="gallery-thumbs">${gallery.map((src,index)=>`<img src="${escapeHTML(src)}" alt="${escapeHTML(product.name)} view ${index+1}" data-gallery="${escapeHTML(src)}">`).join("")}</div></div><div><p class="eyebrow">Product ID: ${escapeHTML(product.id)}</p><h1 style="font-size:2.4rem">${escapeHTML(product.name)}</h1><p class="detail-price">${money(product.price)}</p><span class="availability">${product.available===false?"Unavailable":"Availability to confirm"}</span><div class="detail-list">${[["Category",product.category],["Breed",product.breed],["Age",product.age],["Gender",product.gender],["Location",product.location],["Health information",product.health]].map(([label,value])=>`<div class="detail-item"><small>${label}</small><strong>${escapeHTML(value||"Not specified")}</strong></div>`).join("")}</div><p>${escapeHTML(product.description)}</p><div class="notice">Please personally inspect the product before purchase and pickup. No online payment, UPI checkout, cards, or advance payment collection. Payment only at physical pickup if agreed with the seller.</div><button class="button" id="detail-enquiry">WhatsApp Enquiry</button><form id="product-enquiry-form" class="form-card"><h3>Send a private enquiry</h3><input type="hidden" name="productId" value="${escapeHTML(product.id)}"><div class="form-field"><label>Message</label><textarea name="message" rows="3" maxlength="1000" required placeholder="Ask the seller about this listing"></textarea></div><button class="button button-outline">Send enquiry to my account</button></form></div></section></main>`);
  $("#detail-enquiry").addEventListener("click",()=>enquireProduct(product));
  document.querySelectorAll("[data-gallery]").forEach(thumb=>thumb.addEventListener("click",()=>{$(".product-detail>div>img").src=thumb.dataset.gallery}));
  $("#product-enquiry-form").addEventListener("submit",async event=>{event.preventDefault();try{await submitEnquiry(event.currentTarget);toast("Enquiry saved to your account.")}catch(error){toast(error.message,true)}});
}
async function renderWishlist(){
  const {products,demo}=await loadListings();const ids=await getSavedWishlist();const saved=products.filter(product=>ids.includes(product.id));
  productIndex=new Map(products.map(product=>[product.id,product]));
  setContent(`${pageHero("Mee Wishlist","Your saved hens and birds.")}<main class="content">${demo?demoNote():""}${saved.length?cards(saved):`<div class="notice">Your wishlist is empty. Browse listings and tap ♡ to save a favourite.</div><a class="button" href="categories.html">Explore listings</a>`}</main>`);attachCards();
}
const contentPages={
  about:["About COCOROO","Every Creature. Every Sound. One World.","COCOROO is a marketplace concept focused exclusively on hens and permitted birds. We help people discover listings and connect with sellers directly."],
  contact:["Contact us","We’re here to help.","For listing or website questions, use the seller enquiry button. WhatsApp contact will be available once configured by the site administrator."],
  privacy:["Privacy notice","Your information deserves care.","When Firebase is configured, account data is stored in Firebase services and protected by the supplied security rules. Do not enter real personal information while previewing this demo. LocalStorage is used only for temporary wishlist preferences when Firebase is not configured. No service-account credentials belong in this website."],
  terms:["Terms & safety","Know before you contact a seller.","COCOROO listings are informational. Buyers must verify seller identity, applicable animal and wildlife laws, permits, health, and product details. Personally inspect items before pickup. There are no online payments or advance collections through this website."],
  notifications:["Notifications","Updates for your account.","Sign in to see notifications attached to your account. Notifications will be shown after Firebase is configured."],
  enquiries:["My enquiries","Your conversations with sellers.","Sign in to view enquiries associated with your account."],
  dashboard:["Customer dashboard","Manage your COCOROO account.","Use your dashboard to review your wishlist, update your profile, manage your address, and view enquiries."],
  "not-found":["404 — Page not found","We could not find this page.","The address may be incorrect, or the page may have moved."]
};
function renderStaticPage(key){
  const [title,subtitle,body]=contentPages[key]||["Page not found","We could not find this page.","Use the links below to continue browsing COCOROO."];
  let extra="";
  if(key==="dashboard")extra=`<div class="dashboard-grid"><a class="dashboard-tile" href="profile.html"><h3>My profile</h3><p>Update your details</p></a><a class="dashboard-tile" href="address.html"><h3>Address</h3><p>Manage your delivery or pickup address</p></a><a class="dashboard-tile" href="wishlist.html"><h3>Mee Wishlist</h3><p>Review saved listings</p></a><a class="dashboard-tile" href="enquiries.html"><h3>Enquiries</h3><p>Review your enquiries</p></a><a class="dashboard-tile" href="notifications.html"><h3>Notifications</h3><p>Account updates</p></a><button id="logout" class="button button-outline">Logout</button><button id="delete-account" class="button button-outline">Delete account</button></div>`;
  if(key==="contact")extra=`<div class="notice">Admin Ni Contact Cheyyandi: WhatsApp number will be visible after an administrator configures the public contact setting.</div><button id="seller-enquiry" class="button">Mee Listing Kosam WhatsApp Cheyyandi</button>`;
  if(key==="profile")extra=`<form id="profile-form" class="form-card"><h2>Edit profile</h2><div class="form-field"><label>Full Name</label><input name="fullName" autocomplete="name" required></div><div class="form-field"><label>Email</label><input name="email" type="email" autocomplete="email"></div><div class="form-field"><label>Mobile Number</label><input name="mobile" type="tel" autocomplete="tel"></div><button class="button">Save profile</button></form>`;
  if(key==="address")extra=`<form id="address-form" class="form-card"><h2>Address details</h2><div class="form-grid">${["House Number","Street","Village/City","Mandal","District","State","PIN Code","Country","Landmark"].map(label=>`<div class="form-field"><label>${label}</label><input name="${label.toLowerCase().replaceAll(/[^a-z]+/g,"_")}" ${label==="Country"?'value="India"':""}></div>`).join("")}<div class="form-field full"><button class="button">Save address</button></div></div></form>`;
  if(key==="not-found")extra=`<a class="button" href="index.html">Return home</a>`;
  setContent(`${pageHero(title,subtitle)}<main class="content"><p>${body}</p>${extra}</main>`);
  $("#seller-enquiry")?.addEventListener("click",enquireSeller);
}
function authPage(type){
  const register=type==="register",forgot=type==="forgot-password";
  setContent(`<section class="auth-background"><form id="auth-form" class="form-card"><p class="eyebrow">COCOROO account</p><h1>${register?"Create your account":forgot?"Reset password":"Welcome back"}</h1><p>${register?"Join COCOROO to save favourites and manage enquiries.":forgot?"We’ll email you a secure password reset link.":"Sign in to manage your wishlist and enquiries."}</p>${register?`<div class="form-field"><label>Full Name</label><input name="fullName" autocomplete="name" required></div><div class="form-field"><label>Mobile Number</label><input name="mobile" type="tel" autocomplete="tel" placeholder="+91..." required></div>`:""}<div class="form-field"><label>Email</label><input name="email" type="email" autocomplete="email" required></div>${!forgot?`<div class="form-field"><label>Password</label><input name="password" type="password" autocomplete="${register?"new-password":"current-password"}" minlength="8" required></div>`:""}${register?`<div class="form-field"><label>Confirm Password</label><input name="confirmPassword" type="password" autocomplete="new-password" minlength="8" required></div>`:""}<button class="button" type="submit">${register?"Create account":forgot?"Send reset link":"Sign in"}</button><div id="auth-error" role="status" aria-live="polite"></div><div class="auth-links">${!register&&!forgot?'<a href="forgot-password.html">Forgot password?</a>':""}<a href="${register?"login.html":"register.html"}">${register?"Already registered? Sign in":"Create an account"}</a></div><div class="notice">Email/password authentication requires Firebase configuration. Phone OTP is available once Phone provider and authorized domains are configured in Firebase.</div><details><summary>Use phone OTP instead</summary><div class="form-field"><label>Phone number with country code</label><input id="phone-number" type="tel" placeholder="+1 555 123 4567"></div><div id="recaptcha-container" class="phone-recaptcha"></div><button type="button" id="send-otp" class="button button-outline">Send verification code</button><div class="form-field"><label>Verification code</label><input id="phone-code" inputmode="numeric" autocomplete="one-time-code"></div><button type="button" id="verify-otp" class="button button-outline">Verify code</button></details></form></section>`);
  const form=$("#auth-form");
  form.addEventListener("submit",async event=>{
    event.preventDefault();const error=$("#auth-error");error.textContent="";
    try{
      if(register)await registerCustomer(form);
      else if(forgot)await sendPasswordReset(form.elements.email.value);
      else await signInCustomer(form.elements.email.value,form.elements.password.value);
      if(forgot){toast("Password reset email sent.");return}
      location.href="dashboard.html";
    }catch(err){error.textContent=err.message;error.className="notice";error.setAttribute("role","alert")}
  });
  let phoneConfirmation;
  $("#send-otp").addEventListener("click",async()=>{
    try{const response=await sendPhoneCode($("#phone-number").value,$("#recaptcha-container"));phoneConfirmation=response.confirmation;toast("Firebase verification code sent.")}
    catch(error){$("#auth-error").textContent=error.message;$("#auth-error").className="notice"}
  });
  $("#verify-otp").addEventListener("click",async()=>{
    try{if(!phoneConfirmation)throw new Error("Request a verification code first.");await phoneConfirmation.confirm($("#phone-code").value);location.href="dashboard.html"}
    catch(error){$("#auth-error").textContent=error.message;$("#auth-error").className="notice"}
  });
}
async function customerPage(key){
  try{const {user,fb}=await requireCustomer();renderStaticPage(key);
    if(key==="profile"){
      const profile=await getCustomerProfile();$("#profile-form").elements.fullName.value=profile.fullName||user.displayName||"";$("#profile-form").elements.email.value=profile.email||user.email||"";$("#profile-form").elements.mobile.value=profile.mobile||user.phoneNumber||"";
      $("#profile-form").addEventListener("submit",async event=>{event.preventDefault();try{await saveProfile(event.currentTarget);toast("Profile saved.")}catch(error){toast(error.message,true)}});
    }
    if(key==="address"){
      const address=await getPrivateAddress();const form=$("#address-form");
      for(const [name,value] of Object.entries(address))if(form.elements[name])form.elements[name].value=value;
      form.addEventListener("submit",async event=>{event.preventDefault();try{await saveAddress(event.currentTarget);toast("Address saved.")}catch(error){toast(error.message,true)}});
    }
    if(key==="enquiries"||key==="notifications"){
      const {collection,query,where,getDocs}=fb.firestoreSdk;
      const collectionName=key==="enquiries"?"enquiries":"notifications";
      const snapshot=await getDocs(query(collection(fb.firestore,collectionName),where("userId","==",user.uid)));
      const records=snapshot.docs.map(item=>({id:item.id,...item.data()}));
      const title=key==="enquiries"?"My enquiries":"Notifications";
      const content=records.length?records.map(item=>`<article class="dashboard-tile"><h3>${escapeHTML(item.productId||item.title||"Account update")}</h3><p>${escapeHTML(item.message||item.body||"")}</p><small>${escapeHTML(item.status||"")}</small></article>`).join(""):`<div class="notice">No ${key} to display.</div>`;
      setContent(`${pageHero(title,"Private updates attached to your account.")}<main class="content">${content}</main>`);
    }
    $("#logout")?.addEventListener("click",signOut);
    $("#delete-account")?.addEventListener("click",async()=>{if(confirm("Permanently delete your account?"))try{await deleteAccount();location.href="index.html"}catch(error){toast(error.message,true)}});
    $("#seller-enquiry")?.addEventListener("click",enquireSeller);
  }catch(error){setContent(`${pageHero("Sign in required","Please sign in to access your private account information.")}<main class="content"><div class="notice">${escapeHTML(error.message)}</div><a class="button" href="login.html">Go to login</a></main>`)}
}
async function renderAdmin(){
  const page=document.body.dataset.adminPage;
  if(page==="login"){
    const form=$("#admin-login-form");
    form?.addEventListener("submit",async event=>{event.preventDefault();try{await adminSignIn(form.elements.email.value,form.elements.password.value)}catch(error){$("#admin-error").textContent=error.message}});
    return;
  }
  let context;
  try{context=await requireAdmin()}catch(error){setContent(`${pageHero("Admin access required","Admin portal is protected by Firebase Authentication and server-verified Admin claims.")}<main class="content"><div class="notice">${escapeHTML(error.message)} Demo mode never grants admin access.</div><a class="button" href="../index.html">Return to marketplace</a></main>`);return}
  const adminTitles={dashboard:"Admin dashboard",products:"Manage products",addProduct:"Add product",categories:"Manage categories",enquiries:"Manage enquiries",customers:"Manage customers",banners:"Manage banners",settings:"Website settings",activity:"Activity logs"};
  const title=adminTitles[page]||"Admin portal";
  const navItems=[["dashboard.html","Dashboard","dashboard"],["products.html","Products","products"],["add-product.html","Add product","addProduct"],["categories.html","Categories","categories"],["enquiries.html","Enquiries","enquiries"],["customers.html","Customers","customers"],["banners.html","Banners","banners"],["settings.html","Settings","settings"],["activity-logs.html","Activity logs","activity"]];
  const adminShell=body=>`<div class="admin-layout"><aside class="admin-sidebar"><a class="brand" href="dashboard.html"><span class="brand-mark">C</span><span style="color:white">COCOROO ADMIN</span></a><nav style="margin-top:25px">${navItems.map(([href,label,key])=>`<a class="${page===key?"active":""}" href="${href}">${label}</a>`).join("")}<a href="#" id="admin-logout">Sign out</a><a href="../index.html">Marketplace ↗</a></nav></aside><section class="admin-main"><header class="admin-top"><div><p class="eyebrow">Admin portal</p><h1>${title}</h1></div><span>${escapeHTML(context.user.email||context.user.uid)}</span></header>${body}</section></div>`;
  let body="";
  if(page==="dashboard"){
    const [products,enquiries,customers]=await Promise.all(["products","enquiries","users"].map(listAdminDocs));
    body=`<div class="admin-stats"><div class="admin-stat"><strong>${products.length}</strong><p>Products</p></div><div class="admin-stat"><strong>${products.filter(item=>item.status==="published").length}</strong><p>Published</p></div><div class="admin-stat"><strong>${enquiries.length}</strong><p>Enquiries</p></div><div class="admin-stat"><strong>${customers.length}</strong><p>Customers</p></div></div><div class="notice">Listings are shown as published only after an authorized Admin publishes them. Demo listings never appear in admin data.</div>`;
  }else if(page==="addProduct"){
    body=`<form id="admin-product-form" class="form-card"><div class="form-grid"><div class="form-field"><label>Product name</label><input name="name" maxlength="120" required></div><div class="form-field"><label>Category</label><select name="category">${[...hensCategories,...birdsCategories].map(name=>`<option>${name}</option>`).join("")}</select></div><div class="form-field"><label>Price (₹)</label><input name="price" type="number" min="0" step="1" required></div><div class="form-field"><label>Location</label><input name="location" maxlength="120" required></div><div class="form-field"><label>Breed</label><input name="breed"></div><div class="form-field"><label>Age</label><input name="age"></div><div class="form-field"><label>Gender</label><input name="gender"></div><div class="form-field"><label>Availability</label><select name="available"><option value="true">Available (confirm with seller)</option><option value="false">Unavailable</option></select></div><div class="form-field full"><label>Description</label><textarea name="description" rows="3" maxlength="2000"></textarea></div><div class="form-field full"><label>Health information</label><textarea name="health" rows="2" maxlength="1000"></textarea></div><div class="form-field full"><label>Product images (up to 8, max 10 MB each)</label><input name="images" type="file" accept="image/*" multiple></div><div class="form-field full"><label>Optional video (max 50 MB)</label><input name="video" type="file" accept="video/*"></div></div><div class="form-actions"><button class="button button-outline" name="status" value="draft">Save draft</button><button class="button" name="status" value="published">Publish listing</button></div></form>`;
  }else if(page==="products"){
    const records=await listAdminDocs("products");
    body=`<p><a class="button" href="add-product.html">Add product</a></p><div class="admin-table-wrap"><table class="admin-table"><thead><tr><th>Product</th><th>Category</th><th>Price</th><th>Location</th><th>Status</th><th>Actions</th></tr></thead><tbody>${records.map(item=>`<tr><td>${escapeHTML(item.name)}<br><small>${escapeHTML(item.id)}</small></td><td>${escapeHTML(item.category)}</td><td>${money(item.price)}</td><td>${escapeHTML(item.location)}</td><td>${escapeHTML(item.status)}</td><td><button class="button button-small button-outline" data-edit-product="${escapeHTML(item.id)}">Edit</button> ${item.status==="published"?"":`<button class="button button-small button-outline" data-publish-product="${escapeHTML(item.id)}">Publish</button>`} <button class="button button-small button-outline" data-archive-product="${escapeHTML(item.id)}">Archive</button></td></tr>`).join("")||"<tr><td colspan=6>No products yet.</td></tr>"}</tbody></table></div>`;
  }else if(page==="categories"){
    body=`<p>Only these approved marketplace categories can be seeded or used. Categories outside Hens and Birds are not supported.</p><div class="category-grid">${[...hensCategories,...birdsCategories].map(name=>`<div class="dashboard-tile"><h3>${escapeHTML(name)}</h3></div>`).join("")}</div><button class="button" id="seed-categories">Save approved categories</button>`;
  }else if(page==="enquiries"){
    const records=await listAdminDocs("enquiries");
    body=`<div class="admin-table-wrap"><table class="admin-table"><thead><tr><th>Customer</th><th>Product</th><th>Message</th><th>Status</th><th>Update</th></tr></thead><tbody>${records.map(item=>`<tr><td>${escapeHTML(item.userId)}</td><td>${escapeHTML(item.productId||"—")}</td><td>${escapeHTML(item.message||"—")}</td><td>${escapeHTML(item.status||"new")}</td><td><select data-enquiry-status="${escapeHTML(item.id)}"><option ${item.status==="new"?"selected":""}>new</option><option ${item.status==="in_progress"?"selected":""}>in_progress</option><option ${item.status==="resolved"?"selected":""}>resolved</option></select></td></tr>`).join("")||"<tr><td colspan=5>No enquiries.</td></tr>"}</tbody></table></div>`;
  }else if(page==="customers"){
    const records=await listAdminDocs("users");
    body=`<div class="admin-table-wrap"><table class="admin-table"><thead><tr><th>Name</th><th>Email</th><th>Mobile</th><th>Created</th></tr></thead><tbody>${records.map(item=>`<tr><td>${escapeHTML(item.fullName||"—")}</td><td>${escapeHTML(item.email||"—")}</td><td>${escapeHTML(item.mobile||"—")}</td><td>${item.createdAt?new Date(item.createdAt).toLocaleDateString():"—"}</td></tr>`).join("")||"<tr><td colspan=4>No customer accounts.</td></tr>"}</tbody></table></div>`;
  }else if(page==="settings"){
    const snap=await context.fb.firestoreSdk.getDoc(context.fb.firestoreSdk.doc(context.fb.firestore,"website_settings","public"));
    const number=snap.exists()?snap.data().whatsappNumber||"":"";
    body=`<form id="admin-settings-form" class="form-card"><h2>Public WhatsApp contact</h2><p>Include your country code; digits only. Leave blank to disable WhatsApp enquiry links.</p><div class="form-field"><label>WhatsApp number</label><input name="whatsappNumber" type="tel" inputmode="numeric" value="${escapeHTML(number)}" placeholder="Country code + number"></div><button class="button">Save settings</button></form>`;
  }else if(page==="banners"){
    const records=await listAdminDocs("banners");
    body=`<form id="admin-banner-form" class="form-card"><h2>Publish a banner</h2><div class="form-field"><label>Banner title</label><input name="title" maxlength="100" required></div><div class="form-field"><label>Destination URL (optional)</label><input name="link" type="url"></div><div class="form-field"><label>Banner image</label><input name="image" type="file" accept="image/*" required></div><button class="button">Publish banner</button></form><div class="admin-table-wrap"><table class="admin-table"><thead><tr><th>Banner</th><th>Status</th><th>Action</th></tr></thead><tbody>${records.map(item=>`<tr><td>${escapeHTML(item.title)}</td><td>${escapeHTML(item.status)}</td><td>${item.status==="archived"?"Archived":`<button class="button button-small button-outline" data-archive-banner="${escapeHTML(item.id)}">Archive</button>`}</td></tr>`).join("")||"<tr><td colspan=3>No banners published.</td></tr>"}</tbody></table></div>`;
  }else if(page==="activity"){
    const records=(await listAdminDocs("activity_logs")).sort((a,b)=>(b.createdAt||0)-(a.createdAt||0));
    body=`<div class="admin-table-wrap"><table class="admin-table"><thead><tr><th>Time</th><th>Admin</th><th>Action</th></tr></thead><tbody>${records.map(item=>`<tr><td>${item.createdAt?new Date(item.createdAt).toLocaleString():"—"}</td><td>${escapeHTML(item.actorUid)}</td><td>${escapeHTML(item.action)}</td></tr>`).join("")||"<tr><td colspan=3>No activity recorded.</td></tr>"}</tbody></table></div>`;
  }else{
    body=`<div class="notice">Use the sidebar to manage marketplace records.</div>`;
  }
  setContent(adminShell(body));
  $("#admin-logout")?.addEventListener("click",async event=>{event.preventDefault();await context.fb.authSdk.signOut(context.fb.auth);location.href="index.html"});
  $("#seed-categories")?.addEventListener("click",async()=>{try{await saveCategories([...hensCategories,...birdsCategories]);toast("Approved categories saved.")}catch(error){toast(error.message,true)}});
  $("#admin-settings-form")?.addEventListener("submit",async event=>{event.preventDefault();try{await savePublicSettings(event.currentTarget.elements.whatsappNumber.value);toast("Settings saved.")}catch(error){toast(error.message,true)}});
  document.querySelectorAll("[data-enquiry-status]").forEach(select=>select.addEventListener("change",async()=>{try{await updateEnquiryStatus(select.dataset.enquiryStatus,select.value);toast("Enquiry status updated.")}catch(error){toast(error.message,true)}}));
  document.querySelectorAll("[data-archive-product]").forEach(button=>button.addEventListener("click",async()=>{if(confirm("Archive this listing?"))try{await archiveProduct(button.dataset.archiveProduct);button.closest("tr").remove();toast("Listing archived.")}catch(error){toast(error.message,true)}}));
  document.querySelectorAll("[data-publish-product]").forEach(button=>button.addEventListener("click",async()=>{try{await publishProduct(button.dataset.publishProduct);toast("Listing published.");location.reload()}catch(error){toast(error.message,true)}}));
  document.querySelectorAll("[data-archive-banner]").forEach(button=>button.addEventListener("click",async()=>{if(confirm("Archive this banner?"))try{await archiveBanner(button.dataset.archiveBanner);button.closest("tr").remove();toast("Banner archived.")}catch(error){toast(error.message,true)}}));
  document.querySelectorAll("[data-edit-product]").forEach(button=>button.addEventListener("click",async()=>{
    const row=button.closest("tr");
    try{
      const snap=await context.fb.firestoreSdk.getDoc(context.fb.firestoreSdk.doc(context.fb.firestore,"products",button.dataset.editProduct));
      const item=snap.data();
      const name=prompt("Product name",item.name||"");if(name===null)return;
      const price=Number(prompt("Price in ₹",String(item.price??"")));if(!Number.isFinite(price)||price<0){toast("Enter a valid price.",true);return}
      const location=prompt("Seller location",item.location||"");if(location===null)return;
      const available=confirm("Mark this listing as available?");
      await saveProduct(button.dataset.editProduct,{...item,name,price,location,available});
      row.cells[0].firstChild.textContent=name;row.cells[2].textContent=money(price);row.cells[3].textContent=location;toast("Product updated.");
    }catch(error){toast(error.message,true)}
  }));
  $("#admin-product-form")?.addEventListener("submit",async event=>{
    event.preventDefault();const form=event.currentTarget;
    try{
      const fields=Object.fromEntries(new FormData(form));const id=crypto.randomUUID();
      const category=fields.category;
      const imageFiles=[...form.elements.images.files].slice(0,8);
      const videoFile=form.elements.video.files[0];
      const imageUrls=imageFiles.length?await uploadAdminFiles(imageFiles,`products/${id}`):[];
      const videoUrls=videoFile?await uploadAdminFiles([videoFile],`products/${id}`):[];
      const data={name:fields.name,category,type:hensCategories.includes(category)?"hens":"birds",price:Number(fields.price),location:fields.location,breed:fields.breed,age:fields.age,gender:fields.gender,available:fields.available==="true",description:fields.description,health:fields.health,imageUrls,image:imageUrls[0]||"",videoUrl:videoUrls[0]||"",status:event.submitter?.value==="published"?"published":"draft",createdAt:Date.now()};
      await saveProduct(id,data);await recordActivity(context.fb,context.user,"product.create",{productId:id,status:data.status});toast(data.status==="published"?"Listing published.":"Draft saved.");form.reset();
    }catch(error){toast(error.message,true)}
  });
  $("#admin-banner-form")?.addEventListener("submit",async event=>{
    event.preventDefault();const form=event.currentTarget;
    try{const fields=Object.fromEntries(new FormData(form));const imageUrl=(await uploadAdminFiles([form.elements.image.files[0]],"banners"))[0];await saveBanner({title:fields.title,link:fields.link,imageUrl});toast("Banner published.");form.reset()}catch(error){toast(error.message,true)}
  });
}
async function main(){
  const isAdmin=document.body.dataset.admin==="true";
  if(!isAdmin)renderNavigation();
  const page=document.body.dataset.page;
  if(isAdmin){await renderAdmin();return}
  switch(page){
    case "home":await renderHome();break;
    case "categories":case "hens":case "birds":await renderListing(page);break;
    case "product":await renderProduct();break;
    case "wishlist":await renderWishlist();break;
    case "login":case "register":case "forgot-password":authPage(page);break;
    case "profile":case "address":case "enquiries":case "notifications":case "dashboard":await customerPage(page);break;
    default:renderStaticPage(page);
  }
  document.querySelector("#site-footer")?.classList.add("site-footer");
}
main().catch(error=>{console.error(error);toast("Something went wrong while loading this page.",true)});
window.addEventListener("DOMContentLoaded",()=>setTimeout(()=>$(".splash")?.classList.add("done"),250));
