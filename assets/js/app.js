
const PRODUCTS = [
  {id:'S1',title:'Диван «Комфорт»',cat:'sofas',price:259000,img:'assets/img/product_1.jpg',desc:'Уютный диван, наполнитель — многослойный ППУ.'},
  {id:'S2',title:'Диван «Лофт»',cat:'sofas',price:339000,img:'assets/img/product_2.jpg',desc:'Стильный диван в стиле лофт.'},
  {id:'T1',title:'Стол «Классик»',cat:'tables',price:149000,img:'assets/img/product_3.jpg',desc:'Обеденный стол из ламинированной древесины.'},
  {id:'T2',title:'Стол «Сканди»',cat:'tables',price:179000,img:'assets/img/product_4.jpg',desc:'Минималистичный стол.'},
  {id:'C1',title:'Стул «Эко»',cat:'chairs',price:29000,img:'assets/img/product_5.jpg',desc:'Комфортный стул с мягким сиденьем.'},
  {id:'C2',title:'Стул «Слим»',cat:'chairs',price:39000,img:'assets/img/product_6.jpg',desc:'Узкий, легкий стул.'},
];
let state = {cart: JSON.parse(localStorage.getItem('mvt_cart')||'{}'), filter:'all', q:'', max:600000};

const formatKZT = n => new Intl.NumberFormat('ru-KZ',{style:'currency',currency:'KZT',maximumFractionDigits:0}).format(n);

function renderProducts(){
  const grid = document.querySelector('#productsGrid');
  const items = PRODUCTS.filter(p=> (state.filter==='all'||p.cat===state.filter) && p.price<=state.max && p.title.toLowerCase().includes(state.q));
  grid.innerHTML = items.map(p=>`
    <div class="product">
      <div class="media"><img src="${p.img}" alt="${p.title}" style="width:100%;height:100%;object-fit:cover"></div>
      <div class="body">
        <h3>${p.title}</h3>
        <div class="row"><div class="price">${formatKZT(p.price)}</div><div class="badge">В наличии</div></div>
        <div style="display:flex;justify-content:space-between;align-items:center;margin-top:8px">
          <button class="cta" onclick="openModal('${p.id}')">Подробнее</button>
          <button onclick="addToCart('${p.id}')" style="background:transparent;border:1px solid rgba(255,255,255,0.03);padding:8px 12px;border-radius:10px;color:var(--muted)">Добавить</button>
        </div>
      </div>
    </div>
  `).join('');
  document.getElementById('count').textContent = items.length;
}

function openModal(id){
  const p = PRODUCTS.find(x=>x.id===id);
  document.querySelector('.modal').classList.add('open');
  document.querySelector('.modal .left').innerHTML = '<img src="'+p.img+'" style="width:100%;height:420px;object-fit:cover;border-radius:8px">';
  document.querySelector('.modal .right').innerHTML = '<h3 style="margin-top:0">'+p.title+'</h3><p style="color:var(--muted)">'+p.desc+'</p><p style="font-weight:800;margin-top:12px">'+formatKZT(p.price)+'</p>' +
    '<div style="margin-top:14px;display:flex;gap:8px">' +
      '<button class="cta" onclick="addToCart(\''+p.id+'\'); closeModal();">Купить</button>' +
      '<button style="background:transparent;border:1px solid rgba(255,255,255,0.03);padding:8px 12px;border-radius:10px;color:var(--muted)" onclick="closeModal()">Закрыть</button>' +
    '</div>';
}

function closeModal(){ document.querySelector('.modal').classList.remove('open'); }

function addToCart(id){
  state.cart[id] = (state.cart[id]||0)+1;
  localStorage.setItem('mvt_cart', JSON.stringify(state.cart));
  renderCart();
}

function removeFromCart(id){
  delete state.cart[id];
  localStorage.setItem('mvt_cart', JSON.stringify(state.cart));
  renderCart();
}

function changeQty(id,delta){
  state.cart[id] = Math.max(1, (state.cart[id]||1)+delta);
  localStorage.setItem('mvt_cart', JSON.stringify(state.cart));
  renderCart();
}

function renderCart(){
  const list = document.querySelector('#cartList');
  const entries = Object.entries(state.cart);
  if(entries.length===0){ list.innerHTML = '<div style="color:var(--muted);padding:12px">Корзина пуста</div>'; document.getElementById('cartTotal').textContent = formatKZT(0); document.getElementById('cartCount').textContent = 0; return; }
  let sum=0;
  list.innerHTML = entries.map(([id,q])=>{
    const p = PRODUCTS.find(x=>x.id===id);
    sum += p.price * q;
    return '<div style="display:flex;gap:10px;align-items:center;padding:10px;border-bottom:1px solid rgba(255,255,255,0.02)">' +
      '<img src="'+p.img+'" style="width:64px;height:48px;object-fit:cover;border-radius:6px">' +
      '<div style="flex:1"><div style="font-weight:700">'+p.title+'</div><div style="color:var(--muted);font-size:13px">'+formatKZT(p.price)+' × '+q+'</div></div>' +
      '<div style="display:flex;flex-direction:column;gap:6px">' +
        '<div style="display:flex;gap:6px">' +
          '<button style="padding:6px;border-radius:8px;border:1px solid rgba(255,255,255,0.03);background:transparent" onclick="changeQty(\''+id+'\',-1)">-</button>' +
          '<button style="padding:6px;border-radius:8px;border:1px solid rgba(255,255,255,0.03);background:transparent" onclick="changeQty(\''+id+'\',1)">+</button>' +
        '</div>' +
        '<button style="padding:6px;border-radius:8px;border:none;background:transparent;color:#ff7a7a" onclick="removeFromCart(\''+id+'\')">Удалить</button>' +
      '</div>' +
    '</div>';
  }).join('');
  document.getElementById('cartTotal').textContent = formatKZT(sum);
  document.getElementById('cartCount').textContent = entries.reduce((a,[,q])=>a+q,0);
  document.querySelectorAll('#cartCount, #cartCountSmall').forEach(el=>el.textContent = entries.reduce((a,[,q])=>a+q,0));
}

document.addEventListener('DOMContentLoaded', ()=>{
  document.getElementById('catAll').addEventListener('click', ()=>{state.filter='all';renderProducts();});
  document.getElementById('catSofas').addEventListener('click', ()=>{state.filter='sofas';renderProducts();});
  document.getElementById('catTables').addEventListener('click', ()=>{state.filter='tables';renderProducts();});
  document.getElementById('catChairs').addEventListener('click', ()=>{state.filter='chairs';renderProducts();});
  document.getElementById('search').addEventListener('input', e=>{state.q=e.target.value.toLowerCase();renderProducts();});
  document.getElementById('price').addEventListener('input', e=>{state.max=+e.target.value;document.getElementById('priceVal').textContent=formatKZT(state.max);renderProducts();});
  document.getElementById('openCart').addEventListener('click', ()=>{document.getElementById('cartPanel').style.right = document.getElementById('cartPanel').style.right === '0px' ? '-420px' : '0px';});
  document.getElementById('closeCart').addEventListener('click', ()=>{document.getElementById('cartPanel').style.right = '-420px';});
  document.getElementById('checkout').addEventListener('click', ()=>{ alert('Демо: свяжитесь с нами для оформления заказа.'); });
  document.getElementById('cartFab').addEventListener('click', ()=>{document.getElementById('cartPanel').style.right = document.getElementById('cartPanel').style.right === '0px' ? '-420px' : '0px';});
  renderProducts(); renderCart();
  document.getElementById('year').textContent = new Date().getFullYear();
});
