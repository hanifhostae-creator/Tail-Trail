/* Tail Trail storefront. Products, settings and orders come from the server API. */
{
const app=$('#app');
let products=[],SHIP={freeCA:79,freeUS:149,methods:[]},STORE={},PAY={};
let cart=load('tt_cart',[]),wish=load('tt_wish',[]);
const st={tab:'best',f:{sort:'pop',max:200,stock:false},q:'',pdp:{id:0,size:null,q:1,img:0,tab:'d'},co:{country:'CA',prov:'ON',ship:null,pay:null,code:'',pct:0,busy:false,err:''},order:null,track:null,added:null};

const live=()=>products;
const prodById=id=>products.find(p=>p.id===id);
const fromP=p=>p.sz?p.sz[0][1]:p.p;
const priceOf=(p,s)=>p.sz?((p.sz.find(x=>x[0]===s)||p.sz[0])[1]):p.p;
const persist=()=>{save('tt_cart',cart);save('tt_wish',wish)};
const cartItems=()=>cart.map(c=>{const p=prodById(c.id);return p?{...c,n:p.n,p:priceOf(p,c.size),pr:p}:null}).filter(Boolean);
const cartSub=()=>cartItems().reduce((s,i)=>s+i.p*i.q,0);
let tt;const toast=m=>{const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('on'),2600)};
const r2=n=>Math.round((n+Number.EPSILON)*100)/100;

/* the same maths the server uses, for the live summary (the server's total is what gets charged) */
function calc(items,country,prov,ship,pct){
 const sub=r2(items.reduce((s,i)=>s+i.p*i.q,0)),disc=r2(sub*pct/100),net=r2(sub-disc),lines=[];
 const t=country==='CA'&&TAX[prov];
 if(t){if(t[3])lines.push([`HST ${t[1]}%`,r2((net+ship)*t[1]/100)]);else{lines.push([`GST ${t[1]}%`,r2((net+ship)*t[1]/100)]);if(t[2])lines.push([`${prov==='QC'?'QST':'PST'} ${t[2]}%`,r2(net*t[2]/100)])}}
 const tax=r2(lines.reduce((s,l)=>s+l[1],0));
 return{sub,disc,ship,lines,tax,total:r2(net+ship+tax)};
}
const shipOpts=(country,sub)=>SHIP.methods.filter(m=>m.country===country).map(m=>({...m,cost:m.free&&sub>=(country==='CA'?SHIP.freeCA:SHIP.freeUS)?0:m.price}));

/* components */
const tagEl=p=>p.tag?`<span class="tag ${esc(p.tag.split(' ')[0])}">${esc(p.tag)}</span>`:'';
function card(p){
 const on=wish.includes(p.id),off=p.was&&!p.sz?Math.round((1-p.p/p.was)*100):0;
 return `<article class="card"><a href="#p-${p.id}" class="im" style="background:${tint(p)}" aria-label="${esc(p.n)}">${pic(p)}</a>${tagEl(p)}
 <button class="heart${on?' on':''}" data-a="wish" data-id="${p.id}" aria-label="Save to wishlist" aria-pressed="${on}">${ic('heart')}</button>
 <div class="bd"><span class="ct">${esc(PETS[p.pet])} · ${esc(CATS[p.cat]||'')}</span><h3><a href="#p-${p.id}">${esc(p.n)}</a></h3>
 <div class="price">${p.sz?'<span class="mut small">From</span>':''}<b>${money(fromP(p))}</b>${off>0?`<s>${money(p.was)}</s><span class="off">−${off}%</span>`:''}</div>
 ${p.stock<10&&p.stock>0?`<span class="low">Only ${p.stock} left</span>`:''}${p.stock<=0?'<span class="low">Out of stock</span>':''}
 <div class="cbtns"><button class="btn s" data-a="add" data-id="${p.id}" ${p.stock<=0?'disabled':''}>Add to cart</button><button class="btn p" data-a="buy" data-id="${p.id}" ${p.stock<=0?'disabled':''}>Buy now</button></div></div></article>`;
}
const mini=p=>`<a class="mini" href="#p-${p.id}"><span class="im" style="background:${tint(p)}">${pic(p)}</span><span><b>${esc(p.n)}</b><span class="pr">${p.sz?'From ':''}${money(fromP(p))}</span> ${p.was&&!p.sz?`<s class="mut small">${money(p.was)}</s>`:''}</span></a>`;

/* pages */
function home(){
 const L=live(),cnt=k=>L.filter(p=>p.cat===k).length,half=Math.ceil(L.length/2);
 const r1=L.slice(0,half),r2_=L.slice(half);
 let sel=st.tab==='best'?L.filter(p=>p.tag==='Best seller'):st.tab==='new'?L.filter(p=>p.tag==='New'):L.filter(p=>p.was);
 if(!sel.length)sel=L;
 return `<div class="topb"><div class="w"><section class="hero">
 <nav class="side" aria-label="Shop by category"><h3>Shop by category</h3>${Object.entries(CATS).map(([k,v])=>`<a href="#c-${k}">${esc(v)}<span>${cnt(k)}</span></a>`).join('')}</nav>
 <div class="slider" id="sl"><div class="slides" id="sls">
  <div class="slide a"><div><span class="k">Dogs &amp; cats · Canada-wide</span><h1>Everything for the pets who run your home</h1><p>Food, treats, toys, beds and walking gear, delivered with tracking.</p><a class="btn y" href="#shop">Shop all products</a></div>${heroA}</div>
  <div class="slide b"><div><span class="k">Fast, tracked delivery</span><h1>Free shipping on orders over $${SHIP.freeCA}</h1><p>Canada Post and Purolator across Canada. Now shipping to the US too.</p><a class="btn y" href="#help">See shipping options</a></div>${heroB}</div>
  <div class="slide c"><div><span class="k">Winter comfort</span><h1>Cozy beds for long, cold nights</h1><p>Memory foam, donut and calming beds for every size.</p><a class="btn s" href="#c-beds">Shop beds</a></div>${heroC}</div>
 </div><button class="sbtn l" data-a="sp" aria-label="Previous slide">${ic('l')}</button><button class="sbtn r" data-a="sn" aria-label="Next slide">${ic('r')}</button><div class="dots" id="dots">${[0,1,2].map(i=>`<button data-a="sd" data-i="${i}" aria-label="Slide ${i+1}"${i?'':' class="on"'}></button>`).join('')}</div></div>
 <div class="pbn"><a class="d" href="#shop-dog"><h3>Shop for dogs</h3><p>${L.filter(p=>p.pet!=='cat').length} products: food, chews, beds, leashes</p><span class="go">Shop dogs</span><svg viewBox="70 76 160 230" aria-hidden="true">${DOG}</svg></a>
 <a class="c" href="#shop-cat"><h3>Shop for cats</h3><p>${L.filter(p=>p.pet!=='dog').length} products: food, toys, trees, litter</p><span class="go">Shop cats</span><svg viewBox="205 82 140 222" aria-hidden="true">${CAT}</svg></a></div>
 </section></div>
 ${L.length?`<section style="padding-block:clamp(18px,2vw,26px) clamp(20px,3vw,36px)"><div class="w sh" style="margin-bottom:12px"><h2 style="font-size:clamp(22px,2.2vw,28px)">Trending this week</h2><a class="more" href="#shop">View all products</a></div>
 <div class="mq" aria-label="Trending products, row one"><div class="trk">${[...r1,...r1].map(mini).join('')}</div></div>
 ${r2_.length?`<div class="mq rev" aria-label="Trending products, row two"><div class="trk">${[...r2_,...r2_].map(mini).join('')}</div></div>`:''}</section>`:''}</div>
 <section class="band w"><div class="sh"><div><h2>Featured products</h2><p class="mut" style="margin:6px 0 0">Hand-picked favourites for dogs and cats</p></div><div class="tabs" role="tablist">${[['best','Best sellers'],['new','New arrivals'],['deal','Deals']].map(([k,v])=>`<button role="tab" aria-selected="${st.tab===k}" class="${st.tab===k?'on':''}" data-a="htab" data-k="${k}">${v}</button>`).join('')}</div></div>
 <div class="grid">${sel.slice(0,8).map(card).join('')}</div><div style="text-align:center;margin-top:28px"><a class="btn o" href="#shop">View all ${L.length} products ${ic('r')}</a></div></section>
 <section class="promo band"><div class="w"><div><h2>Shipping to the US, now live</h2><p>Order from anywhere in the United States with Canada Post Tracked Packet or UPS. Free US shipping on orders over $${SHIP.freeUS}.</p><a class="btn y" href="#help">How shipping works</a></div>${heroB}</div></section>
 <section class="band w"><div style="text-align:center;margin-bottom:28px"><h2>Why shop with Tail Trail</h2><p class="mut" style="margin:8px 0 0">Made for Canadian pet parents, from first click to doorstep.</p></div><div class="why">
 <div><span class="wic">${ic('leaf')}</span><h3>A Canadian brand</h3><p>Tail Trail® is a registered trademark in Canada (${esc(STORE.trademark||'TMA 1,376,011')}). Prices in Canadian dollars, taxes calculated for your province.</p></div>
 <div><span class="wic">${ic('truck')}</span><h3>Tracked on every order</h3><p>Every parcel ships with a tracking number. Follow it from our warehouse to your door on the order tracking page.</p></div>
 <div><span class="wic">${ic('shield')}</span><h3>Pay the way you like</h3><p>Cards, Apple Pay and Google Pay through Stripe, PayPal, or Interac e-Transfer.</p></div></div></section>
 <section class="w"><div class="news"><div><h2>Get 10% off your first order</h2><p style="margin:8px 0 0;opacity:.9">Join the Tail Trail list for new arrivals and member-only deals.</p></div><form data-f="news"><input type="email" id="nem" required placeholder="Your email address" aria-label="Email address"><button class="btn y">Subscribe</button></form></div></section>`;
}

function shop(h){
 let L=live(),title='All products',crumb='All products';
 if(h==='shop-dog'){L=L.filter(p=>p.pet!=='cat');title=crumb='Dogs'}
 else if(h==='shop-cat'){L=L.filter(p=>p.pet!=='dog');title=crumb='Cats'}
 else if(h.startsWith('c-')){const k=h.slice(2);L=L.filter(p=>p.cat===k);title=crumb=CATS[k]||'Products'}
 else if(h==='deals'){L=L.filter(p=>p.was);title=crumb='Deals'}
 else if(h==='wishlist'){L=L.filter(p=>wish.includes(p.id));title=crumb='Your wishlist'}
 else if(h==='search'){const q=st.q.toLowerCase();L=L.filter(p=>(p.n+' '+CATS[p.cat]+' '+PETS[p.pet]+' '+(p.d||'')).toLowerCase().includes(q));title=`Results for “${esc(st.q)}”`;crumb='Search'}
 const f=st.f;L=L.filter(p=>fromP(p)<=f.max&&(!f.stock||p.stock>0));
 if(f.sort==='lo')L=[...L].sort((a,b)=>fromP(a)-fromP(b));else if(f.sort==='hi')L=[...L].sort((a,b)=>fromP(b)-fromP(a));else if(f.sort==='az')L=[...L].sort((a,b)=>a.n.localeCompare(b.n));
 const lk=(href,t)=>`<a href="#${href}" class="${h===href?'on':''}">${t}</a>`;
 return `<div class="w"><div class="crumb"><a href="#home">Home</a> / ${crumb}</div>
 <div class="shop"><aside class="filt"><div><h4>Pet</h4><div class="cl">${lk('shop','All pets')}${lk('shop-dog','Dogs')}${lk('shop-cat','Cats')}</div></div>
 <div><h4>Category</h4><div class="cl">${Object.entries(CATS).map(([k,v])=>lk('c-'+k,esc(v))).join('')}${lk('deals','Deals')}</div></div>
 <div><h4>Price up to <span id="mx">${money(f.max)}</span></h4><input type="range" id="fmax" min="10" max="200" step="5" value="${f.max}" data-c="fmax" aria-label="Maximum price"><label class="chk"><input type="checkbox" id="fstock" data-c="fstock" ${f.stock?'checked':''}> In stock only</label></div></aside>
 <section><div class="bar"><div><h1 style="font-size:clamp(28px,3vw,38px)">${title}</h1><span class="mut">${L.length} product${L.length===1?'':'s'}</span></div>
 <select id="fsort" data-c="fsort" aria-label="Sort products">${[['pop','Most popular'],['lo','Price: low to high'],['hi','Price: high to low'],['az','Name: A to Z']].map(([k,v])=>`<option value="${k}" ${f.sort===k?'selected':''}>${v}</option>`).join('')}</select></div>
 ${L.length?`<div class="grid">${L.map(card).join('')}</div>`:`<div class="empty"><h3>Nothing here yet</h3><p class="mut">${h==='wishlist'?'Tap the heart on any product to save it for later.':'Try another category or raise the price filter.'}</p><a class="btn s" href="#shop">Browse all products</a></div>`}</section></div></div>`;
}

function pdp(id){
 const p=prodById(id);if(!p)return `<div class="w band"><div class="empty"><h2>This product isn’t available</h2><a class="btn s" href="#shop">Browse all products</a></div></div>`;
 const s=st.pdp;if(s.id!==id)Object.assign(s,{id,size:p.sz?p.sz[0][0]:null,q:1,img:0,tab:'d'});
 const pr=priceOf(p,s.size),views=[[tint(p),1],['var(--soft)',1.3],[TINT[(p.id+1)%3],.82]];
 const rel=live().filter(x=>x.id!==p.id&&(x.cat===p.cat||x.pet===p.pet)).slice(0,4);
 const sku='TT-'+String(p.id).padStart(4,'0');
 const tabs={d:`<p>${esc(p.d)}</p>${p.f&&p.f.length?`<ul>${p.f.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:''}`,
  s:`<table class="spec"><tr><td>SKU</td><td>${sku}</td></tr><tr><td>For</td><td>${esc(PETS[p.pet])}</td></tr><tr><td>Category</td><td>${esc(CATS[p.cat]||p.cat)}</td></tr>${p.sz?`<tr><td>Sizes</td><td>${p.sz.map(x=>esc(x[0])).join(', ')}</td></tr>`:''}<tr><td>Brand</td><td>Tail Trail®</td></tr></table>`,
  h:`<p><b>Canada:</b> free Canada Post Expedited on orders over $${SHIP.freeCA}. Faster options at checkout.</p><p><b>United States:</b> free on orders over $${SHIP.freeUS}. Import duties may apply.</p><p><b>Returns:</b> unopened items can be returned within 30 days of delivery.</p>`};
 return `<div class="w"><div class="crumb"><a href="#home">Home</a> / <a href="#${p.pet==='cat'?'shop-cat':'shop-dog'}">${esc(PETS[p.pet])}</a> / <a href="#c-${esc(p.cat)}">${esc(CATS[p.cat]||p.cat)}</a></div>
 <div class="pdp"><div class="gal"><div class="main" style="background:${views[s.img][0]}"><div class="zoom" style="transform:scale(${p.img?1:views[s.img][1]})">${pic(p)}</div>${tagEl(p)}</div>
 ${p.img?'':`<div class="thumbs">${views.map((v,i)=>`<button data-a="img" data-i="${i}" class="${s.img===i?'on':''}" style="background:${v[0]}" aria-label="View ${i+1}">${art(p.art,p.c)}</button>`).join('')}</div>`}</div>
 <div class="info"><span class="mut" style="font-weight:700">${esc(PETS[p.pet])} · ${esc(CATS[p.cat]||p.cat)} · SKU ${sku}</span><h1>${esc(p.n)}</h1>
 <div class="price"><b>${money(pr)}</b>${p.was&&!p.sz?`<s>${money(p.was)}</s><span class="off">Save ${money(p.was-p.p)}</span>`:''}<span class="mut small">CAD</span></div>
 <p style="margin:0">${esc(p.d)}</p>
 ${p.sz?`<div><label>Size: ${esc(s.size)}</label><div class="opts" style="margin-top:8px">${p.sz.map(x=>`<button data-a="size" data-s="${esc(x[0])}" class="${x[0]===s.size?'on':''}">${esc(x[0])} · ${money(x[1])}</button>`).join('')}</div></div>`:''}
 <div>${p.stock>0?`<span class="instock">${ic('check')} In stock</span>${p.stock<10?` <span class="low">· only ${p.stock} left</span>`:''}`:'<span class="low">Out of stock</span>'}</div>
 <div class="buy"><div class="qty"><button data-a="pq" data-d="-1" aria-label="Decrease quantity">−</button><span id="pqv">${s.q}</span><button data-a="pq" data-d="1" aria-label="Increase quantity">+</button></div>
 <button class="btn s" data-a="padd" ${p.stock<=0?'disabled':''}>${ic('cart')} Add to cart</button><button class="btn p" data-a="pbuy" ${p.stock<=0?'disabled':''}>Buy now</button>
 <button class="ib heart${wish.includes(p.id)?' on':''}" style="position:static;box-shadow:none;border:2px solid var(--line)" data-a="wish" data-id="${p.id}" aria-label="Save to wishlist">${ic('heart')}</button></div>
 <form class="est" data-f="est"><input id="pc" placeholder="Postal or ZIP code" aria-label="Postal or ZIP code"><button class="btn o sm">Estimate delivery</button></form><div id="estr" class="small"></div>
 <div class="perks"><div>${ic('truck')} Free shipping in Canada on orders over $${SHIP.freeCA}</div><div>${ic('ret')} 30-day returns on unopened items</div><div>${ic('shield')} Secure checkout: Stripe, PayPal or Interac e-Transfer</div></div></div></div>
 <div class="ptabs"><div class="tabs" role="tablist">${[['d','Description'],['s','Details'],['h','Shipping & returns']].map(([k,v])=>`<button role="tab" aria-selected="${s.tab===k}" class="${s.tab===k?'on':''}" data-a="ptab" data-k="${k}">${v}</button>`).join('')}</div><div class="ptab">${tabs[s.tab]}</div></div>
 ${rel.length?`<section class="band" style="padding-inline:0"><h2 style="margin-bottom:20px">You may also like</h2><div class="grid">${rel.map(card).join('')}</div></section>`:''}</div>`;
}

/* checkout */
function provField(){
 const c=st.co.country;
 if(c==='CA')return `<label for="prov">Province / territory</label><select id="prov" data-c="prov" required>${Object.entries(TAX).map(([k,v])=>`<option value="${k}" ${st.co.prov===k?'selected':''}>${v[0]}</option>`).join('')}</select>`;
 return `<label for="prov">State</label><select id="prov" data-c="prov" required>${US.map(k=>`<option ${st.co.prov===k?'selected':''}>${k}</option>`).join('')}</select>`;
}
function shipList(){
 const opts=shipOpts(st.co.country,cartSub());
 if(!opts.find(o=>o.id===st.co.ship))st.co.ship=opts[0]?.id||null;
 return opts.map(o=>`<label class="opt"><input type="radio" name="ship" value="${esc(o.id)}" data-c="ship" ${o.id===st.co.ship?'checked':''}><span class="grow"><b>${esc(o.name)}</b><span class="mut small">${esc(o.eta)}</span></span><b>${o.cost?money(o.cost):'Free'}</b></label>`).join('')||'<p class="mut">No shipping method is set up for this country yet.</p>';
}
const coTotals=()=>{const o=shipOpts(st.co.country,cartSub()).find(x=>x.id===st.co.ship);return calc(cartItems(),st.co.country,st.co.prov,o?o.cost:0,st.co.pct)};
function summary(){
 const items=cartItems(),t=coTotals();
 return `<h3 style="margin-bottom:10px">Order summary</h3>${items.map(i=>`<div class="ci"><span class="im" style="background:${tint(i.pr)}">${pic(i.pr)}<em>${i.q}</em></span><span><b>${esc(i.n)}</b>${i.size?`<span class="mut small">${esc(i.size)}</span>`:''}</span><b>${money(i.p*i.q)}</b></div>`).join('')}
 <form class="promof" data-f="promo"><input id="code" placeholder="Discount code" aria-label="Discount code" value="${esc(st.co.code)}"><button class="btn o sm">Apply</button></form>
 <div class="row"><span>Subtotal</span><span>${money(t.sub)}</span></div>${t.disc?`<div class="row" style="color:var(--coral)"><span>Discount (${esc(st.co.code)})</span><span>−${money(t.disc)}</span></div>`:''}
 <div class="row"><span>Shipping</span><span>${t.ship?money(t.ship):'Free'}</span></div>${t.lines.map(l=>`<div class="row"><span>${l[0]}</span><span>${money(l[1])}</span></div>`).join('')}
 ${st.co.country==='US'?'<div class="row mut small"><span>Import duties may apply on delivery</span></div>':''}
 <div class="row tot" style="border-top:1px solid var(--line);margin-top:8px;padding-top:12px"><span>Total</span><span>${money(t.total)} <span class="mut small">CAD</span></span></div>
 <div class="secure">${ic('shield')} Payments are processed by Stripe and PayPal. Tail Trail never sees or stores your card number.</div>`;
}
const payMethods=()=>[['card','Credit or debit card','Visa, Mastercard, Amex, Apple Pay, Google Pay · secure Stripe checkout','card'],['paypal','PayPal','Pay with your PayPal account or Pay Later',''],['etransfer','Interac e-Transfer','Send from your bank after ordering. We ship once it arrives.','']].filter(m=>PAY[m[0]]);
function checkout(){
 if(!cart.length)return `<div class="w band"><div class="empty"><h2>Your cart is empty</h2><p class="mut">Add a few things your pet will love, then come back to check out.</p><a class="btn s" href="#shop">Start shopping</a></div></div>`;
 const c=st.co,pm=payMethods();if(!pm.find(m=>m[0]===c.pay))c.pay=pm[0]?.[0]||null;
 const v=load('tt_contact',{});
 return `<div class="w"><div class="crumb steps"><a href="#home">Tail Trail</a> › <span>Cart</span> › <b>Checkout</b> › <span>Confirmation</span></div>
 <div class="co"><form data-f="order" id="cof" novalidate>
 ${c.err?`<div class="alert" role="alert">${esc(c.err)}</div>`:''}
 <section><h3><i>1</i>Contact</h3><div class="fld"><label for="em">Email</label><input id="em" type="email" required autocomplete="email" placeholder="you@example.com" value="${esc(v.em)}"></div><label class="chk"><input type="checkbox" id="nl" checked> Email me new arrivals and offers</label></section>
 <section><h3><i>2</i>Delivery</h3>
 <div class="fld"><label for="ctry">Country</label><select id="ctry" data-c="country"><option value="CA" ${c.country==='CA'?'selected':''}>Canada</option><option value="US" ${c.country==='US'?'selected':''}>United States</option></select></div>
 <div class="f2"><div class="fld"><label for="fn">First name</label><input id="fn" required autocomplete="given-name" value="${esc(v.fn)}"></div><div class="fld"><label for="ln">Last name</label><input id="ln" required autocomplete="family-name" value="${esc(v.ln)}"></div></div>
 <div class="fld"><label for="ad">Address</label><input id="ad" required autocomplete="address-line1" value="${esc(v.ad)}"></div>
 <div class="fld"><label for="ad2">Apartment, suite (optional)</label><input id="ad2" autocomplete="address-line2" value="${esc(v.ad2)}"></div>
 <div class="f3"><div class="fld"><label for="city">City</label><input id="city" required autocomplete="address-level2" value="${esc(v.city)}"></div><div class="fld" id="provw">${provField()}</div><div class="fld"><label for="pz" id="pzl">${c.country==='CA'?'Postal code':'ZIP code'}</label><input id="pz" required autocomplete="postal-code" value="${esc(v.pz)}" ${c.country==='CA'?'pattern="[A-Za-z]\\d[A-Za-z] ?\\d[A-Za-z]\\d" placeholder="A1A 1A1"':'pattern="\\d{5}(-\\d{4})?" placeholder="12345"'}></div></div>
 <div class="fld"><label for="ph">Phone (for delivery updates)</label><input id="ph" type="tel" autocomplete="tel" value="${esc(v.ph)}"></div></section>
 <section><h3><i>3</i>Shipping method</h3><div id="shipw">${shipList()}</div></section>
 <section><h3><i>4</i>Payment</h3>
 ${pm.length?pm.map(m=>`<label class="opt"><input type="radio" name="pay" value="${m[0]}" data-c="pay" ${c.pay===m[0]?'checked':''}><span class="grow"><b>${m[1]}</b><span class="mut small">${m[2]}</span></span>${m[3]?ic(m[3]):''}</label>`).join(''):'<div class="alert">Online payments are being set up. Please check back soon or contact us to order.</div>'}
 ${c.pay==='etransfer'?`<div class="stripe">After you place the order we’ll show the e-Transfer details and email them to you. ${esc(PAY.etransferNote||'')}</div>`:''}</section>
 <button class="btn p" id="placebtn" style="width:100%;min-height:58px;font-size:17px" ${!pm.length||c.busy?'disabled':''}>${c.busy?'<span class="spin"></span> Processing…':(c.pay==='paypal'?'Continue to PayPal':c.pay==='card'?'Continue to secure payment':'Place order')+` · <span id="pt">${money(coTotals().total)}</span>`}</button>
 <p class="mut small" style="text-align:center">By placing an order you agree to Tail Trail’s terms and return policy.</p></form>
 <aside class="sum" id="sum">${summary()}</aside></div></div>`;
}
function updCo(){const w=$('#shipw');if(!w)return;w.innerHTML=shipList();$('#sum').innerHTML=summary();const pt=$('#pt');if(pt)pt.textContent=money(coTotals().total)}
const formVals=()=>{const g=id=>(document.getElementById(id)?.value||'').trim();return{em:g('em'),fn:g('fn'),ln:g('ln'),ad:g('ad'),ad2:g('ad2'),city:g('city'),pz:g('pz'),ph:g('ph')}};

/* order views */
const STEPS=['Paid','Packed','Shipped','Out for delivery','Delivered'];
function timeline(o){
 if(['Cancelled','Refunded'].includes(o.status))return `<div class="alert">This order was ${o.status.toLowerCase()}.</div>`;
 const k=STEPS.indexOf(o.status),d=new Date(o.created_at);
 const txt=['Payment received','Packed and ready for pickup',`Handed to ${esc(o.shipping_method)}`,'On the truck for delivery today','Delivered. Enjoy, and give them a scratch from us'];
 const pre=k<0?`<div class="${''}"><i></i><span><b>${esc(o.status)}</b><span class="mut small">Order placed ${d.toLocaleDateString('en-CA',{month:'short',day:'numeric'})}</span></span></div>`:'';
 return `<div class="tl">${pre}${STEPS.map((s,i)=>`<div class="${i<=k?'done':''}"><i>${i<=k?ic('check'):''}</i><span><b>${s}</b><span class="mut small">${txt[i]}${i===0&&k>=0?' · '+d.toLocaleDateString('en-CA',{month:'short',day:'numeric'}):''}</span></span></div>`).join('')}</div>
 ${o.tracking_number?`<p><b>${esc(o.shipping_method)}</b> tracking number <b>${esc(o.tracking_number)}</b>${o.tracking_url?` · <a href="${esc(o.tracking_url)}" target="_blank" rel="noopener">Track on carrier site</a>`:''}</p>`:'<p class="mut">A tracking number will appear here as soon as your parcel ships.</p>'}`;
}
const orderLines=o=>`<div style="border-top:1px solid var(--line);padding-top:14px">${o.items.map(i=>`<div class="row"><span>${i.qty} × ${esc(i.name)}${i.size?' · '+esc(i.size):''}</span><span>${money(i.unit_price*i.qty)}</span></div>`).join('')}
 <div class="row mut"><span>Shipping</span><span>${o.shipping?money(o.shipping):'Free'}</span></div>${o.discount>0?`<div class="row mut"><span>Discount</span><span>−${money(o.discount)}</span></div>`:''}${(o.tax_lines||[]).map(l=>`<div class="row mut"><span>${esc(l[0])}</span><span>${money(l[1])}</span></div>`).join('')}
 <div class="row tot" style="margin-top:8px"><span>Total</span><span>${money(o.total)} CAD</span></div></div>`;
function thanks(){
 const o=st.order;
 if(o===null)return `<div class="w band loading"><span class="spin"></span> Loading your order…</div>`;
 if(!o)return `<div class="w band"><div class="empty"><h2>We couldn’t open that order</h2><p class="mut">Use the link in your confirmation email, or look it up with your order number.</p><a class="btn s" href="#track">Track an order</a></div></div>`;
 const paid=o.payment_status==='paid',et=o.status==='Awaiting e-Transfer',pending=!paid&&!et;
 return `<div class="w band" style="max-width:860px"><div class="box"><div style="display:flex;gap:16px;align-items:center;flex-wrap:wrap"><span class="ok${pending?' wait':''}">${ic(pending?'card':'check')}</span><div><span class="mut">Order ${esc(o.no)}</span><h1 style="font-size:clamp(28px,3.4vw,40px)">${pending?'Payment not completed':`Thank you, ${esc(o.first_name)}!`}</h1></div></div>
 ${et&&o.etransfer?`<div class="etr"><b>Send your Interac e-Transfer</b><div class="row"><span>Amount</span><b>${money(o.total)} CAD</b></div><div class="row"><span>Send to</span><b>${esc(o.etransfer.email)}</b></div><div class="row"><span>Message</span><b>${esc(o.no)}</b></div><p class="small" style="margin:8px 0 0">${esc(o.etransfer.note)}</p></div>`:''}
 ${pending?`<p>We didn’t receive the payment for this order. If you were charged, contact us at ${esc(STORE.email||'')} with your order number; otherwise you can place the order again.</p><a class="btn p" href="#checkout">Back to checkout</a>`:`<p>${et?`We’ve received your order and emailed these details to <b>${esc(o.email)}</b>. We’ll confirm and ship as soon as your e-Transfer arrives.`:`Your order is confirmed and a receipt is on its way to <b>${esc(o.email)}</b>.`} You can follow it any time on the order tracking page.</p>${timeline(o)}`}
 ${orderLines(o)}
 <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:18px"><a class="btn s" href="#track">Track an order</a><a class="btn o" href="#shop">Keep shopping</a></div></div></div>`;
}
function track(){
 const o=st.track;
 return `<div class="w band" style="max-width:860px"><h1>Track your order</h1><p class="mut">Enter the order number from your confirmation email and the email you ordered with.</p>
 <form class="box" data-f="track" style="display:flex;gap:12px;flex-wrap:wrap;align-items:end"><div class="fld" style="flex:1 1 180px;margin:0"><label for="tno">Order number</label><input id="tno" required placeholder="TT-10001" value="${o?esc(o.no):''}"></div><div class="fld" style="flex:1 1 220px;margin:0"><label for="tem">Email</label><input id="tem" type="email" required placeholder="you@example.com"></div><button class="btn s">${ic('search')} Find my order</button></form>
 ${o===false?'<div class="empty" style="margin-top:16px"><h3>We couldn’t find that order</h3><p class="mut">Check the order number and email in your confirmation and try again.</p></div>':''}
 ${o?`<div class="box" style="margin-top:16px"><div class="row" style="flex-wrap:wrap"><h3>${esc(o.no)} · ${esc(o.status)}</h3><span class="mut">${esc(o.city)}, ${esc(o.province)} · ${o.country==='CA'?'Canada':'United States'}</span></div>${timeline(o)}${orderLines(o)}</div>`:''}</div>`;
}
function help(){
 const S=STORE;
 return `<div class="w band" style="max-width:920px"><h1>Help &amp; information</h1>
 <div class="tm" style="margin-top:20px">${logo}<div><b>Tail Trail® is a registered trademark in Canada</b><div class="mut small">Registration No. ${esc(S.trademark)} · Registered ${esc(S.registered)} · Canadian Intellectual Property Office</div></div></div>
 <h2 style="margin:32px 0 12px">Shipping</h2><div class="tw"><table class="at stack"><thead><tr><th>Method</th><th>Ships to</th><th>Delivery time</th><th>Price</th></tr></thead><tbody>${SHIP.methods.map(m=>`<tr><td><b>${esc(m.name)}</b></td><td>${m.country==='CA'?'Canada':'United States'}</td><td>${esc(m.eta)}</td><td>${money(m.price)}${m.free?` · free over $${m.country==='CA'?SHIP.freeCA:SHIP.freeUS}`:''}</td></tr>`).join('')}</tbody></table></div>
 ${SHIP.note?`<p class="mut small">${esc(SHIP.note)} Delivery times are carrier estimates.</p>`:''}
 <h2 style="margin:28px 0 8px">Returns</h2><p>Unopened items can be returned within 30 days of delivery for a full refund. If your pet won’t eat an opened bag of food, contact us and we’ll exchange it for a different recipe. Refunds go back to the original payment method within 5–10 business days of us receiving the return.</p>
 <h2 style="margin:28px 0 8px">Frequently asked questions</h2>
 <details><summary>Which payment methods do you accept?</summary><p>Visa, Mastercard and American Express, Apple Pay and Google Pay (all through Stripe’s secure checkout), PayPal, and Interac e-Transfer.</p></details>
 <details><summary>Do you charge sales tax?</summary><p>Yes, for Canadian orders we charge GST, HST, PST or QST based on the delivery province. US orders don’t include Canadian tax; import duties may apply on delivery.</p></details>
 <details><summary>How do I track my order?</summary><p>Use the <a href="#track">order tracking page</a> with your order number and email. You’ll also get an email with the carrier tracking number when the parcel ships.</p></details>
 <details><summary>Can I change or cancel my order?</summary><p>Contact us within 2 hours of ordering and we’ll do our best before it ships.</p></details>
 <h2 style="margin:28px 0 8px">Contact us</h2><p>Email <b>${esc(S.email)}</b>${S.phone?` · Phone <b>${esc(S.phone)}</b>`:''}${S.address?`<br>${esc(S.address)}`:''}. We reply within one business day.</p></div>`;
}

/* drawer */
function drawer(){
 const items=cartItems(),sub=cartSub(),need=SHIP.freeCA-sub;
 $('#dr').innerHTML=`<div class="top"><h3>Your cart (${items.reduce((s,i)=>s+i.q,0)})</h3><button class="ib" data-a="cart-close" aria-label="Close cart">${ic('x')}</button></div>
 <div class="items">${st.added&&items.length?`<div class="added">${ic('check')}<span>Added to your cart<br><b>${esc(st.added)}</b></span></div>`:''}${items.length?`<p class="small" style="margin:8px 0">${need>0?`You’re <b>${money(need)}</b> away from free shipping in Canada`:'<b>You’ve unlocked free shipping in Canada</b>'}</p><div class="prog"><i style="width:${Math.min(100,sub/SHIP.freeCA*100)}%"></i></div>
 ${items.map((i,k)=>`<div class="ci"><a href="#p-${i.id}" class="im" style="background:${tint(i.pr)}">${pic(i.pr)}</a><span><b>${esc(i.n)}</b>${i.size?`<span class="mut small">${esc(i.size)}</span><br>`:''}<span class="qty" style="margin-top:6px"><button data-a="cq" data-k="${k}" data-d="-1" aria-label="Decrease">−</button><span>${i.q}</span><button data-a="cq" data-k="${k}" data-d="1" aria-label="Increase">+</button></span></span><span style="text-align:end"><b>${money(i.p*i.q)}</b><br><button class="lnk" data-a="crm" data-k="${k}">Remove</button></span></div>`).join('')}`
 :`<div class="empty" style="margin-top:20px"><h3>Your cart is empty</h3><p class="mut">Find something your pet will love.</p><a class="btn s" href="#shop" data-a="cart-close">Shop now</a></div>`}</div>
 ${items.length?`<div class="foot"><div class="row tot"><span>Subtotal</span><span>${money(sub)}</span></div><span class="mut small">Shipping and taxes calculated at checkout</span><a class="btn p" href="#checkout" data-a="cart-close" style="width:100%;min-height:52px;font-size:16px">${ic('shield')} Secure checkout · ${money(sub)}</a><button class="btn o" data-a="cart-close">Continue shopping</button></div>`:''}`;
}
const openCart=on=>{$('#dr').classList.toggle('on',on);$('#ov').classList.toggle('on',on);if(on){drawer();st.added=null}};
function hdr(){
 const n=cart.reduce((s,c)=>s+c.q,0);$('#cc').textContent=n||'';$('#wc').textContent=wish.length||'';
 const h=location.hash.slice(1);document.querySelectorAll('#nav a').forEach(a=>a.classList.toggle('on',a.getAttribute('href')==='#'+h));
}
function addCart(id,size,q){
 const p=prodById(id);if(!p)return;size=size??(p.sz?p.sz[0][0]:null);
 const ex=cart.find(c=>c.id===id&&c.size===size);if(ex)ex.q+=q;else cart.push({id,size,q});
 persist();hdr();st.added=p.n+(size?' · '+size:'');
}

/* router */
let timer;
const TITLES={home:'Tail Trail | Pet supplies for dogs and cats in Canada',checkout:'Checkout | Tail Trail',track:'Track your order | Tail Trail',help:'Help | Tail Trail',thanks:'Your order | Tail Trail'};
function go(keep){
 const h=location.hash.slice(1)||'home';
 let html;
 if(h==='home')html=home();
 else if(['shop','deals','search','wishlist'].includes(h)||h.startsWith('shop-')||h.startsWith('c-'))html=shop(h);
 else if(h.startsWith('p-'))html=pdp(+h.slice(2));
 else if(h==='checkout')html=checkout();
 else if(h==='thanks')html=thanks();
 else if(h==='track')html=track();
 else if(h==='help')html=help();
 else html=home();
 document.title=h.startsWith('p-')&&prodById(+h.slice(2))?prodById(+h.slice(2)).n+' | Tail Trail':TITLES[h]||'Tail Trail';
 app.innerHTML=html;if(!keep){window.scrollTo(0,0);openCart(false)}hdr();
 clearInterval(timer);
 const s=$('#sls');
 if(s){s.addEventListener('scroll',()=>{const i=Math.round(s.scrollLeft/s.clientWidth);document.querySelectorAll('#dots button').forEach((b,k)=>b.classList.toggle('on',k===i))},{passive:true});
  if(!RM)timer=setInterval(()=>{if(!document.hidden&&!$('#sl:hover'))slide(1)},5500)}
}
function slide(d,to){const s=$('#sls');if(!s)return;const n=s.children.length,i=Math.round(s.scrollLeft/s.clientWidth);const t=to??((i+d+n)%n);s.scrollTo({left:t*s.clientWidth,behavior:RM?'auto':'smooth'})}

async function placeOrder(){
 const f=$('#cof');
 if(!f.checkValidity()){f.reportValidity();return}
 const v=formVals();save('tt_contact',v);
 st.co.busy=true;st.co.err='';go(true);
 try{
  const r=await api('/api/checkout',{method:'POST',body:{email:v.em,firstName:v.fn,lastName:v.ln,phone:v.ph,address1:v.ad,address2:v.ad2,city:v.city,province:st.co.prov,postal:v.pz,country:st.co.country,shippingMethod:st.co.ship,payment:st.co.pay,code:st.co.pct?st.co.code:'',newsletter:$('#nl')?.checked,items:cart.map(c=>({id:c.id,size:c.size,qty:c.q}))}});
  if(st.co.pay==='etransfer'){cart=[];persist()}
  else save('tt_pending',{at:Date.now()});
  location.href=r.redirect;
 }catch(e){st.co.busy=false;st.co.err=e.message;go(true);for(const[k,x] of Object.entries(v)){const i=document.getElementById(k);if(i)i.value=x}window.scrollTo({top:0,behavior:'smooth'})}
}

/* events */
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a,id=+b.dataset.id;
 if(a==='add'){addCart(id,null,1);openCart(true)}
 else if(a==='buy'){addCart(id,null,1);location.hash='checkout'}
 else if(a==='wish'){e.preventDefault();wish=wish.includes(id)?wish.filter(x=>x!==id):[...wish,id];persist();const on=wish.includes(id);document.querySelectorAll(`[data-a="wish"][data-id="${id}"]`).forEach(x=>{x.classList.toggle('on',on);x.setAttribute('aria-pressed',on)});hdr();toast(on?'Saved to wishlist':'Removed from wishlist')}
 else if(a==='cart-open')openCart(true);
 else if(a==='cart-close')openCart(false);
 else if(a==='cq'){const c=cart[+b.dataset.k];c.q+= +b.dataset.d;if(c.q<1)cart.splice(+b.dataset.k,1);persist();hdr();drawer();updCo()}
 else if(a==='crm'){cart.splice(+b.dataset.k,1);persist();hdr();drawer();updCo()}
 else if(a==='sp')slide(-1);else if(a==='sn')slide(1);else if(a==='sd')slide(0,+b.dataset.i);
 else if(a==='htab'){st.tab=b.dataset.k;go(true)}
 else if(a==='size'){st.pdp.size=b.dataset.s;go(true)}
 else if(a==='img'){st.pdp.img=+b.dataset.i;go(true)}
 else if(a==='ptab'){st.pdp.tab=b.dataset.k;go(true)}
 else if(a==='pq'){st.pdp.q=Math.max(1,st.pdp.q+ +b.dataset.d);$('#pqv').textContent=st.pdp.q}
 else if(a==='padd'){addCart(st.pdp.id,st.pdp.size,st.pdp.q);openCart(true)}
 else if(a==='pbuy'){addCart(st.pdp.id,st.pdp.size,st.pdp.q);location.hash='checkout'}
});
document.addEventListener('change',e=>{
 const t=e.target,c=t.dataset.c;if(!c)return;
 if(c==='fmax'){st.f.max=+t.value;go(true)}else if(c==='fstock'){st.f.stock=t.checked;go(true)}else if(c==='fsort'){st.f.sort=t.value;go(true)}
 else if(c==='country'){st.co.country=t.value;st.co.prov=t.value==='CA'?'ON':'NY';$('#provw').innerHTML=provField();const pz=$('#pz');$('#pzl').textContent=t.value==='CA'?'Postal code':'ZIP code';pz.pattern=t.value==='CA'?'[A-Za-z]\\d[A-Za-z] ?\\d[A-Za-z]\\d':'\\d{5}(-\\d{4})?';pz.placeholder=t.value==='CA'?'A1A 1A1':'12345';updCo()}
 else if(c==='prov'){st.co.prov=t.value;updCo()}
 else if(c==='ship'){st.co.ship=t.value;updCo()}
 else if(c==='pay'){st.co.pay=t.value;const v=formVals();save('tt_contact',v);go(true)}
});
document.addEventListener('input',e=>{if(e.target.id==='fmax')$('#mx').textContent=money(+e.target.value)});
document.addEventListener('submit',async e=>{
 const f=e.target.dataset.f;if(!f)return;e.preventDefault();const v=id=>(document.getElementById(id)?.value||'').trim();
 if(f==='search'){st.q=v('q');if(!st.q)return;location.hash==='#search'?go():location.hash='search'}
 else if(f==='news'){try{await api('/api/newsletter',{method:'POST',body:{email:v('nem')}});e.target.innerHTML='<p style="margin:0;font-weight:800">You’re on the list. Use code WELCOME10 at checkout.</p>'}catch(err){toast(err.message)}}
 else if(f==='est'){const z=v('pc').toUpperCase(),r=$('#estr');
  const country=/^[A-Z]\d[A-Z] ?\d[A-Z]\d$/.test(z)?'CA':/^\d{5}(-\d{4})?$/.test(z)?'US':'';
  r.textContent=country?`To ${z}: `+SHIP.methods.filter(m=>m.country===country).map(m=>m.name+', '+m.eta).join(' · '):'Enter a Canadian postal code (A1A 1A1) or a US ZIP code (12345).'}
 else if(f==='promo'){const c=v('code').toUpperCase();if(!c){st.co.code='';st.co.pct=0;updCo();return}
  try{const d=await api('/api/discount',{method:'POST',body:{code:c}});st.co.code=d.code;st.co.pct=+d.percent;toast(`${d.code} applied: ${+d.percent}% off`)}catch(err){st.co.code='';st.co.pct=0;toast(err.message)}updCo()}
 else if(f==='order')placeOrder();
 else if(f==='track'){try{st.track=await api(`/api/track?no=${encodeURIComponent(v('tno').toUpperCase())}&email=${encodeURIComponent(v('tem'))}`)}catch(err){st.track=false}go(true)}
});
document.addEventListener('keydown',e=>{if(e.key==='Escape')openCart(false);if($('#sls')&&e.target===document.body){if(e.key==='ArrowRight')slide(1);if(e.key==='ArrowLeft')slide(-1)}});

/* static bits */
$('#trust').innerHTML=[['truck','Free shipping over $79','Across Canada, fully tracked'],['ret','30-day easy returns','On unopened items'],['shield','Secure checkout','Stripe, PayPal, Interac e-Transfer'],['leaf','Canadian brand','Ships to Canada & the US']].map(([i,a,b])=>`<div><span class="tic">${ic(i)}</span><p style="margin:0"><b>${a}</b><span>${b}</span></p></div>`).join('');
document.querySelectorAll('footer [data-i]').forEach(a=>a.insertAdjacentHTML('afterbegin',ic(a.dataset.i)));
$('#pays').innerHTML=[['VISA','color:#1a1f71;font-style:italic;font-size:15px'],['<svg width="30" height="18" viewBox="0 0 30 18" aria-label="Mastercard"><circle cx="10" cy="9" r="8" fill="#eb001b"/><circle cx="20" cy="9" r="8" fill="#f79e1b" opacity=".9"/></svg>',''],['AMEX','background:#2e77bc;color:#fff'],['<span style="color:#003087">Pay</span><span style="color:#009cde">Pal</span>','display:flex;font-style:italic'],['Apple Pay','background:#000;color:#fff'],['G Pay','color:#3c4043'],['Interac','background:#fdb913;color:#000']].map(([t,c])=>`<span style="${c}">${t}</span>`).join('');
$('#lg').innerHTML=logo;$('#lg2').innerHTML=logo;$('#qbtn').innerHTML=ic('search');
$('#trk').insertAdjacentHTML('afterbegin',ic('truck'));$('#wl').insertAdjacentHTML('afterbegin',ic('heart'));$('#cb').insertAdjacentHTML('afterbegin',ic('cart'));
addEventListener('hashchange',()=>{if(location.hash==='#thanks'&&!st.order)loadOrder();go()});

async function loadOrder(){
 const u=new URLSearchParams(location.search),no=u.get('order'),k=u.get('k');
 if(!no||!k){st.order=false;return}
 try{st.order=await api(`/api/orders/${encodeURIComponent(no)}?k=${encodeURIComponent(k)}`);
  if(st.order.payment_status==='paid'&&load('tt_pending',null)){cart=[];persist();try{localStorage.removeItem('tt_pending')}catch(e){}}
 }catch(e){st.order=false}
 if(location.hash==='#thanks')go(true);
}

(async()=>{
 try{
  const d=await api('/api/store');
  products=d.products;SHIP=d.shipping;STORE=d.store;PAY=d.payments;
  cart=cart.filter(c=>prodById(c.id));persist();
  if(STORE.email)$('#femail').lastChild.textContent=STORE.email;
  if(STORE.announcement){const a=$('#ann');a.textContent=STORE.announcement;a.hidden=false}
  const u=new URLSearchParams(location.search);
  if(u.get('cancelled')){st.co.err='Payment was cancelled. Your cart is still here, so you can try again or choose another payment method.';history.replaceState(null,'','/#checkout')}
  if(location.hash==='#thanks')loadOrder();
  go();
 }catch(e){app.innerHTML=`<div class="w band"><div class="empty"><h2>The store is taking a short break</h2><p class="mut">We couldn’t load products just now. Please refresh in a minute.</p></div></div>`}
})();
}
