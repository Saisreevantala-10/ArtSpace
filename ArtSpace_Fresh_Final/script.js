const artworks = {
  "ganesha-divine": {title:"Ganesha Divine", price:2200, img:"assets/ganesha-divine.jpg"},
  "intricate-story-art": {title:"Stories in Every Line", price:1800, img:"assets/intricate-story-art.jpg"},
  "tiger-spirit": {title:"Tiger Spirit", price:1900, img:"assets/tiger-spirit.jpg"},
  "tiger-spirit-2": {title:"Wild Gaze", price:1700, img:"assets/tiger-spirit.jpg"},
  "shiva-flame": {title:"Shiva in Flame", price:2400, img:"assets/shiva-flame.jpg"},
  "venkateswara-lotus": {title:"Venkateswara on Lotus", price:2100, img:"assets/venkateswara-lotus.jpg"},
  "radha-krishna": {title:"Divine Connection", price:1800, img:"assets/radha-krishna.jpg"},
  "ganesha-celebration": {title:"Ganesha Celebration", price:2000, img:"assets/ganesha-celebration.jpg"},
  "horse-portrait": {title:"Free Spirit", price:1600, img:"assets/horse-portrait.jpg"},
  "ganesha-love-embroidery": {title:"Ganesha in Thread", price:1500, img:"assets/ganesha-love-embroidery.jpg"}
};

let saved = JSON.parse(localStorage.getItem("artspaceSaved") || "[]");
let cart = JSON.parse(localStorage.getItem("artspaceCart") || "[]");

const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const money = n => "₹" + n.toLocaleString("en-IN");

function saveState(){
  localStorage.setItem("artspaceSaved", JSON.stringify(saved));
  localStorage.setItem("artspaceCart", JSON.stringify(cart));
  updateCounts();
  refreshHearts();
}
function updateCounts(){
  $("#savedCount").textContent = saved.length;
  $("#cartCount").textContent = cart.reduce((a,x)=>a+x.qty,0);
}
function refreshHearts(){
  $$(".heart,.heart-float").forEach(btn=>{
    btn.classList.toggle("saved", saved.includes(btn.dataset.id));
    if(btn.classList.contains("heart") || btn.classList.contains("heart-float"))
      btn.textContent = saved.includes(btn.dataset.id) ? "♥" : "♡";
  });
}
function toast(msg){
  const t=$("#toast"); t.textContent=msg; t.classList.add("show");
  clearTimeout(window.toastTimer); window.toastTimer=setTimeout(()=>t.classList.remove("show"),2200);
}
function openModal(id){ $("#"+id).classList.add("open"); }
function closeModals(){ $$(".modal").forEach(m=>m.classList.remove("open")); }

$$("[data-close]").forEach(b=>b.addEventListener("click",closeModals));
$$(".modal").forEach(m=>m.addEventListener("click",e=>{if(e.target===m)m.classList.remove("open")}));
document.addEventListener("keydown",e=>{if(e.key==="Escape")closeModals()});

$("#themeBtn").addEventListener("click",()=>{
  document.body.classList.toggle("light");
  localStorage.setItem("artspaceTheme",document.body.classList.contains("light")?"light":"dark");
  $("#themeBtn").textContent=document.body.classList.contains("light")?"☀":"☾";
});
if(localStorage.getItem("artspaceTheme")==="light"){
  document.body.classList.add("light"); $("#themeBtn").textContent="☀";
}

$("#loginBtn").addEventListener("click",()=>openModal("loginModal"));
$("#savedBtn").addEventListener("click",()=>{renderSaved();openModal("savedModal")});
$("#cartBtn").addEventListener("click",()=>{renderCart();openModal("cartModal")});
$("#submitBtn").addEventListener("click",()=>openModal("submitModal"));
$("#submitHeroBtn").addEventListener("click",()=>openModal("submitModal"));
$("#openSubmitFromLogin").addEventListener("click",()=>{closeModals();openModal("submitModal")});

function toggleSaved(id){
  if(saved.includes(id)){saved=saved.filter(x=>x!==id);toast("Removed from your collection");}
  else{saved.push(id);toast("Saved to your collection ♥");}
  saveState();
}
function addCart(id){
  if(!artworks[id]) return;
  const found=cart.find(x=>x.id===id);
  if(found) found.qty++;
  else cart.push({id,qty:1});
  saveState(); toast("Added to your store cart 🛒");
}
document.addEventListener("click",e=>{
  const heart=e.target.closest(".heart,.heart-float");
  const add=e.target.closest(".add-cart");
  if(heart) toggleSaved(heart.dataset.id);
  if(add) addCart(add.dataset.id);
});

function renderSaved(){
  const box=$("#savedList");
  if(!saved.length){box.innerHTML='<p class="muted">You have not saved any artworks yet. Tap ♡ on an artwork to keep it here.</p>';return}
  box.innerHTML=saved.map(id=>{
    const a=artworks[id]; if(!a)return "";
    return `<div class="saved-item"><div><b>${a.title}</b><div class="muted">${money(a.price)}</div></div><button data-remove-save="${id}">Remove</button></div>`;
  }).join("");
}
$("#savedList").addEventListener("click",e=>{
  const id=e.target.dataset.removeSave;if(!id)return;
  saved=saved.filter(x=>x!==id);saveState();renderSaved();
});

function renderCart(){
  const list=$("#cartList"), summary=$("#cartSummary");
  if(!cart.length){
    list.innerHTML='<p class="muted">Your cart is empty. Choose an artwork and tap 🛒.</p>';
    summary.innerHTML=""; $("#checkoutBtn").disabled=true; return;
  }
  $("#checkoutBtn").disabled=false;
  list.innerHTML=cart.map(x=>{
    const a=artworks[x.id]; return `<div class="cart-item">
      <img src="${a.img}" alt="${a.title}">
      <div><h4>${a.title}</h4><p>${money(a.price)} each</p>
      <div class="qty"><button data-minus="${x.id}">−</button><span>${x.qty}</span><button data-plus="${x.id}">+</button></div></div>
      <b>${money(a.price*x.qty)}</b>
    </div>`;
  }).join("");
  const subtotal=cart.reduce((s,x)=>s+artworks[x.id].price*x.qty,0), shipping=80, total=subtotal+shipping;
  summary.innerHTML=`<div class="summary-row"><span>Subtotal</span><b>${money(subtotal)}</b></div>
    <div class="summary-row"><span>Delivery</span><b>${money(shipping)}</b></div>
    <div class="summary-row total"><span>Total</span><b>${money(total)}</b></div>`;
}
$("#cartList").addEventListener("click",e=>{
  const plus=e.target.dataset.plus, minus=e.target.dataset.minus;
  if(!plus&&!minus)return;
  const id=plus||minus, item=cart.find(x=>x.id===id);
  if(!item)return;
  if(plus)item.qty++; else item.qty--;
  cart=cart.filter(x=>x.qty>0);saveState();renderCart();
});
$("#checkoutBtn").addEventListener("click",()=>{
  if(!cart.length)return;
  const d=new Date(); d.setDate(d.getDate()+6);
  $("#deliveryDate").textContent=d.toLocaleDateString("en-IN",{day:"numeric",month:"long",year:"numeric"});
  closeModals();openModal("checkoutModal");
});

$("#loginForm").addEventListener("submit",e=>{
  e.preventDefault(); closeModals(); toast("Demo login successful — welcome to ArtSpace!");
});

$("#checkoutForm").addEventListener("submit",e=>{
  e.preventDefault();
  const name=$("#buyerName").value.trim() || "Artist";
  const order="AS"+Math.floor(100000+Math.random()*900000);
  cart=[];saveState();closeModals();
  toast(`Order ${order} placed for ${name}. Demo checkout complete!`);
});

const search=$("#searchInput");
function filterGallery(){
  const q=search.value.toLowerCase().trim();
  const active=$(".filter.active").dataset.filter;
  let visible=0;
  $$(".art-card").forEach(card=>{
    const category=card.dataset.category, text=card.dataset.search;
    const okCat=active==="all"||category.includes(active);
    const okSearch=!q||text.toLowerCase().includes(q);
    const show=okCat&&okSearch; card.style.display=show?"":"none"; if(show)visible++;
  });
  $("#noResults").style.display=visible?"none":"block";
}
search.addEventListener("input",filterGallery);
$$(".filter").forEach(btn=>btn.addEventListener("click",()=>{
  $$(".filter").forEach(x=>x.classList.remove("active"));btn.classList.add("active");filterGallery();
}));

$("#artFile").addEventListener("change",e=>{
  const file=e.target.files[0]; if(!file)return;
  const url=URL.createObjectURL(file);
  $("#uploadPreview").innerHTML=`<img src="${url}" alt="Upload preview"><small>${file.name}</small>`;
});
$("#submitForm").addEventListener("submit",e=>{
  e.preventDefault();
  const file=$("#artFile").files[0];
  if(!file)return;
  const reader=new FileReader();
  reader.onload=()=>{
    const card=document.createElement("article");
    card.className="art-card";
    card.dataset.category=$("#artCategory").value.toLowerCase();
    card.dataset.search=`${$("#artTitle").value} ${$("#artistName").value} ${$("#artCategory").value}`.toLowerCase();
    card.innerHTML=`<div class="art-image"><img src="${reader.result}" alt="${$("#artTitle").value}"><div class="card-actions"><button class="heart" data-id="uploaded-${Date.now()}">♡</button></div><span class="tag">NEW</span></div>
      <div class="card-body"><p>${$("#artCategory").value.toUpperCase()} • ${$("#artistName").value}</p><h3>${$("#artTitle").value}</h3><div class="card-bottom"><span>${$("#artStory").value||"A new story shared on ArtSpace."}</span><b>Contact artist</b></div></div>`;
    $("#artGrid").prepend(card);$("#artCount").textContent=$$(".art-card").length;
    closeModals();$("#submitForm").reset();$("#uploadPreview").innerHTML="＋<b>Choose artwork image</b><small>JPG, PNG or WEBP</small>";
    toast("Artwork added to this demo gallery ✦");
  };
  reader.readAsDataURL(file);
});

function initVisitors(){
  let v=Number(localStorage.getItem("artspaceVisits")||0)+1;
  localStorage.setItem("artspaceVisits",v);
  $("#visitorCount").textContent=v;
}
updateCounts();refreshHearts();initVisitors();
