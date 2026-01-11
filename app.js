// --- GLOBAL DATA ---
let products = [];
let cart = [];
let history = [];

// --- ELEMENTS ---
const productList = document.getElementById("productList");
const filterCategory = document.getElementById("filterCategory");
const search = document.getElementById("search");
const saleCategory = document.getElementById("saleCategory");
const saleProduct = document.getElementById("saleProduct");
const salePackQty = document.getElementById("salePackQty");
const saleUnit = document.getElementById("saleUnit");
const saleQty = document.getElementById("saleQty");
const cartList = document.getElementById("cartList");
const totalEl = document.getElementById("total");
const historyList = document.getElementById("historyList");

const newCat = document.getElementById("newCat");
const newName = document.getElementById("newName");
const newPackQty = document.getElementById("newPackQty");
const newUnit = document.getElementById("newUnit");
const newQty = document.getElementById("newQty");
const newPrice = document.getElementById("newPrice");

// --- LOAD PRODUCTS ---
function loadProducts(){
  const saved = localStorage.getItem("products");
  if(saved){
    products = JSON.parse(saved);
  } else {
    products = [
      { id:1, name:"Truba PVC 50mm", cat:"Santexnika", price:18000, qty:116, unit:"m", packQty:1 },
      { id:2, name:"Truba PVC 110mm", cat:"Santexnika", price:45000, qty:80, unit:"m", packQty:1 },
      { id:3, name:"Kran sharli 1/2", cat:"Santexnika", price:25000, qty:89, unit:"dona", packQty:1 },
      { id:4, name:"Elektr sim 2x1.5", cat:"Elektrika", price:8500, qty:488, unit:"m", packQty:1 },
      { id:5, name:"Rozetka", cat:"Elektrika", price:12000, qty:148, unit:"dona", packQty:1 },
      { id:6, name:"LED chiroq 12W", cat:"Elektrika", price:28000, qty:95, unit:"dona", packQty:1 },
      { id:7, name:"Sement M400 50kg", cat:"Qurilish", price:85000, qty:200, unit:"kg", packQty:50 },
      { id:8, name:"G‘isht qizil", cat:"Qurilish", price:1200, qty:8000, unit:"dona", packQty:1 },
      { id:9, name:"Gipsokarton", cat:"Qurilish", price:75000, qty:105, unit:"m²", packQty:1 }
    ];
    saveProducts();
  }
}

function saveProducts(){ localStorage.setItem("products", JSON.stringify(products)); }

loadProducts();

// --- NAV ---
function showSection(id){
  document.querySelectorAll(".section").forEach(s=>s.classList.remove("active"));
  document.getElementById(id).classList.add("active");
}

// --- GET CATEGORIES ---
function getCategories(){
  const cats = new Set();
  products.forEach(p=>cats.add(p.cat||"Noma’lum"));
  return Array.from(cats);
}

// --- RENDER PRODUCTS ---
function renderProducts(){
  productList.innerHTML = "";
  const catFilter = filterCategory.value || "all";
  const searchQ = search.value.toLowerCase();

  const categories = getCategories();
  categories.forEach(cat=>{
    const filtered = products.filter(p=>{
      const productCat = p.cat || "Noma’lum";
      return (catFilter === "all" || productCat === cat) &&
             p.name.toLowerCase().includes(searchQ);
    });

    if(filtered.length){
      productList.innerHTML += `<h3 class="section-title">${cat}</h3>`;
      filtered.forEach(p=>{
        const productCat = p.cat || "Noma’lum";
        const productUnit = p.unit || "dona";
        const packQty = p.packQty || 1;
        const qty = p.qty || 0;
        productList.innerHTML += `<li>
          <b>${p.name}</b><br>
          Bo‘lim: ${productCat}<br>
          Narx: ${p.price.toLocaleString()} so‘m / ${productUnit}<br>
          Bir qadoq: ${packQty} ${productUnit}<br>
          Ombor: ${qty} ${productUnit}
        </li>`;
      });
    }
  });
}

filterCategory.onchange = renderProducts;
search.oninput = renderProducts;
renderProducts();

// --- SALE ---
saleCategory.onchange = ()=>{
  saleProduct.innerHTML = `<option value="">Mahsulotni tanlang</option>`;
  products.filter(p=>p.cat===saleCategory.value)
          .forEach(p=> saleProduct.innerHTML += `<option value="${p.id}">${p.name}</option>`);
  salePackQty.value = ""; saleUnit.value=""; saleQty.value=1;
};

saleProduct.onchange = ()=>{
  const p = products.find(p=>p.id==saleProduct.value);
  if(p){ salePackQty.value=p.packQty; saleUnit.value=p.unit; saleQty.value=1; }
  else { salePackQty.value=""; saleUnit.value=""; saleQty.value=""; }
};

// --- CART ---
function addToCart(){
  const id = +saleProduct.value;
  const qtyCount = +saleQty.value;
  const p = products.find(p=>p.id==id);
  if(!p || qtyCount<=0 || qtyCount*p.packQty>p.qty){ return alert("Xato miqdor"); }
  cart = cart.filter(c=>c.id!==id);
  const item = { id:p.id, name:p.name, cat:p.cat, unit:p.unit, packQty:p.packQty, price:p.price, qty:qtyCount*p.packQty, total:qtyCount*p.packQty*p.price, date:new Date() };
  cart.push(item);
  p.qty -= item.qty;
  saveProducts(); updateCart(); renderProducts();
}

function updateCart(){
  cartList.innerHTML=""; let total=0;
  cart.forEach(c=>{
    total+=c.total;
    cartList.innerHTML += `<li><b>${c.name}</b> (${c.cat})<br>${c.qty} ${c.unit} x ${c.price.toLocaleString()} = <b>${c.total.toLocaleString()} so‘m</b><br>Bir qadoq: ${c.packQty} ${c.unit}<br>Sana: ${c.date.toLocaleDateString()} ${c.date.toLocaleTimeString()}<br><button onclick="removeFromCart(${c.id})">❌ O‘chirish</button></li>`;
  });
  totalEl.textContent = total.toLocaleString();
}

function removeFromCart(id){
  const item = cart.find(c=>c.id==id);
  if(!item) return;
  const p = products.find(p=>p.id==id);
  if(p) p.qty += item.qty;
  cart = cart.filter(c=>c.id!==id);
  saveProducts(); updateCart(); renderProducts();
}

// --- PDF & HISTORY ---
function generatePDF(){
  const { jsPDF } = window.jspdf;
  const pdf = new jsPDF();
  let y=10; const now=new Date();
  pdf.text("QURILISH STORE CHEK",10,y); y+=8;
  pdf.text(`Sana: ${now.toLocaleDateString()} ${now.toLocaleTimeString()}`,10,y); y+=10;
  cart.forEach(c=>{
    pdf.text(`${c.name} (${c.cat})`,10,y); y+=6;
    pdf.text(`Miqdor: ${c.qty} ${c.unit} = ${c.total.toLocaleString()} so‘m`,10,y); y+=6;
    pdf.text(`Bir qadoq: ${c.packQty} ${c.unit}`,10,y); y+=8;
  });
  pdf.text(`JAMI: ${totalEl.textContent} so‘m`,10,y+5);
  pdf.text("Manzil: Samarqand, Miyonqol, Ko‘ksoqol",10,y+15);
  pdf.text("Tel: +998 94 021 29 80",10,y+22);
  pdf.save("chek.pdf");
  history.push(...cart); cart=[]; updateCart(); renderHistory();
}

function renderHistory(){
  historyList.innerHTML="";
  history.forEach(h=>{
    historyList.innerHTML+=`<li><b>${h.name}</b> (${h.cat})<br>${h.qty} ${h.unit} x ${h.price.toLocaleString()} = ${h.total.toLocaleString()} so‘m<br>Bir qadoq: ${h.packQty} ${h.unit}<br><small>${h.date.toLocaleDateString()} ${h.date.toLocaleTimeString()}</small><br><button onclick="removeFromHistory(${h.id})">❌ O‘chirish</button></li>`;
  });
}

function removeFromHistory(id){ history = history.filter(h=>h.id!==id); renderHistory(); }

// --- ADD NEW PRODUCT ---
function addNewProduct(){
  const name = newName.value.trim(),
        cat = newCat.value || "Noma’lum",
        packQty = +newPackQty.value,
        unit = newUnit.value || "dona",
        qty = +newQty.value,
        price = +newPrice.value;
  if(!name || !unit || packQty<=0 || qty<=0 || price<=0){ return alert("Iltimos barcha maydonlarni to‘ldiring!"); }
  const id = products.length ? Math.max(...products.map(p=>p.id))+1 : 1;
  products.push({ id, name, cat, packQty, unit, qty:packQty*qty, price });
  saveProducts(); alert("Mahsulot qo‘shildi!"); renderProducts();
  newName.value=""; newPackQty.value=""; newUnit.value=""; newQty.value=""; newPrice.value="";
  if(saleCategory.value===cat) saleCategory.onchange();
}
