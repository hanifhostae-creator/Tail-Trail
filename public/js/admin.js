/* Tail Trail admin panel */
{
const root=$('#root');
let me=null,cache={},tt;
const toast=m=>{const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('on'),2600)};
const fmtDate=d=>new Date(d).toLocaleString('en-CA',{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'});
const day=d=>new Date(d).toLocaleDateString('en-CA',{month:'short',day:'numeric',year:'numeric'});
const pill=s=>`<span class="pill ${esc(String(s).split(' ')[0])}">${esc(s)}</span>`;
const CARRIERS=[['canadapost','Canada Post'],['purolator','Purolator'],['ups','UPS'],['usps','USPS'],['fedex','FedEx'],['','Other']];
const NAV=[['dashboard','Dashboard','grid'],['orders','Orders','box'],['products','Products','tag'],['customers','Customers','paw'],['discounts','Discount codes','pct'],['shipping','Shipping','truck'],['payments','Payments','card'],['settings','Store settings','store'],['account','Account','gear']];
const panel=(on)=>{$('#dr').classList.toggle('on',on);$('#ov').classList.toggle('on',on)};
const q=(o)=>Object.entries(o).filter(([,v])=>v!==''&&v!=null).map(([k,v])=>k+'='+encodeURIComponent(v)).join('&');

function shell(tab,body){
 return `<div class="adm-w"><aside><a href="#dashboard" class="logo">${logo}<b>Tail Trail</b></a><span class="who hide">${esc(me.email)}</span>
 ${NAV.map(([k,v,i])=>`<a class="n ${tab===k?'on':''}" href="#${k}">${ic(i)}${v}</a>`).join('')}
 <a class="n" href="/" target="_blank" rel="noopener" style="margin-top:auto">${ic('store')}View store</a><a class="n" href="#" data-a="logout">${ic('x')}Sign out</a></aside><main id="main">${body}</main></div>`;
}
const loginView=(err='')=>`<div class="login"><form data-f="login"><a class="logo">${logo}<b style="color:var(--teal2)">Tail Trail</b></a><h2 style="text-align:center;font-size:24px">Admin sign in</h2>
 ${err?`<div class="alert">${esc(err)}</div>`:''}<div class="fld"><label for="le">Email</label><input id="le" type="email" autocomplete="username" required></div>
 <div class="fld"><label for="lp">Password</label><input id="lp" type="password" autocomplete="current-password" required></div><button class="btn p">Sign in</button></form></div>`;

/* dashboard */
async function vDashboard(){
 const s=await api('/api/admin/stats');
 const days=[...Array(14)].map((_,i)=>{const d=new Date();d.setDate(d.getDate()-13+i);const k=d.toISOString().slice(0,10);const r=s.days.find(x=>String(x.d).slice(0,10)===k);return[d,r?+r.revenue:0]});
 const mx=Math.max(...days.map(d=>d[1]),1),smx=Math.max(...s.statuses.map(x=>x.n),1);
 return `<div class="ahead"><div><span class="mut">Welcome back</span><h1>${s.toShip} order${s.toShip===1?'':'s'} waiting to ship</h1></div><a class="btn p" href="#orders">Fulfil orders</a></div>
 <div class="kpis"><div><span>Revenue, last 30 days</span><b>${money(s.revenue)}</b><span>Paid orders, CAD</span></div><div><span>Paid orders, 30 days</span><b>${s.orders}</b></div><div><span>Average order</span><b>${money(s.aov)}</b></div><div><span>Low-stock products</span><b style="color:var(--coral)">${s.low.length}</b></div></div>
 <div class="panels"><div class="pan"><h3>Revenue, last 14 days</h3><div class="bars">${days.map(([d,v],i)=>`<div class="r"><span>${d.toLocaleDateString('en-CA',{weekday:'short'})} ${d.getDate()}</span><span class="t"><i style="width:${v/mx*100}%"></i></span><span>${money(v)}</span></div>`).join('')}</div></div>
 <div class="pan"><h3>Orders by status</h3><div class="bars">${s.statuses.length?s.statuses.map(x=>`<div class="r" style="grid-template-columns:140px minmax(0,1fr) 30px"><span>${esc(x.status)}</span><span class="t"><i style="width:${x.n/smx*100}%"></i></span><span>${x.n}</span></div>`).join(''):'<p class="mut">No orders yet.</p>'}</div>
 <h3 style="margin:22px 0 10px">Low stock</h3>${s.low.map(p=>`<div class="row small" style="padding:4px 0"><span>${esc(p.name)}</span><b style="color:var(--coral)">${p.stock} left</b></div>`).join('')||'<p class="mut small">All products are well stocked.</p>'}</div></div>
 <div class="pan"><div class="row"><h3>Recent orders</h3><a href="#orders" class="small" style="font-weight:800;color:var(--coral)">All orders</a></div>
 ${s.recent.length?`<div class="tw"><table class="at stack"><thead><tr><th>Order</th><th>Date</th><th>Customer</th><th>Ship to</th><th>Total</th><th>Status</th></tr></thead><tbody>${s.recent.map(o=>`<tr class="click" data-a="order" data-no="${esc(o.order_no)}"><td><b>${esc(o.order_no)}</b></td><td>${fmtDate(o.created_at)}</td><td>${esc(o.first_name)} ${esc(o.last_name)}</td><td>${esc(o.city)}, ${esc(o.province)}</td><td><b>${money(o.total)}</b></td><td>${pill(o.status)}</td></tr>`).join('')}</tbody></table></div>`:'<div class="empty"><h3>No orders yet</h3><p class="mut">New orders from the store appear here the moment they are placed.</p></div>'}</div>`;
}

/* orders */
const of={q:'',status:'all',page:1};
async function vOrders(){
 const d=await api('/api/admin/orders?'+q(of));
 return `<div class="ahead"><h1>Orders</h1><span class="mut">${d.total} order${d.total===1?'':'s'}</span></div>
 <div class="pan"><form class="afilt" data-f="ofilter"><input id="oq" type="search" placeholder="Search order, name, email or city" value="${esc(of.q)}" aria-label="Search orders"><select id="os" aria-label="Status"><option value="all">All statuses</option>${d.statuses.map(s=>`<option ${of.status===s?'selected':''}>${s}</option>`).join('')}</select><button class="btn s sm">Search</button></form>
 ${d.rows.length?`<div class="tw"><table class="at stack"><thead><tr><th>Order</th><th>Date</th><th>Customer</th><th>Ship to</th><th>Items</th><th>Total</th><th>Payment</th><th>Status</th></tr></thead><tbody>${d.rows.map(o=>`<tr class="click" data-a="order" data-no="${esc(o.order_no)}"><td><b>${esc(o.order_no)}</b></td><td>${fmtDate(o.created_at)}</td><td>${esc(o.first_name)} ${esc(o.last_name)}<div class="mut small">${esc(o.email)}</div></td><td>${esc(o.city)}, ${esc(o.province)}<div class="mut small">${esc(o.shipping_method)}</div></td><td>${o.items||0}</td><td><b>${money(o.total)}</b></td><td>${esc(o.payment_label)}<div class="mut small">${esc(o.payment_status)}</div></td><td>${pill(o.status)}</td></tr>`).join('')}</tbody></table></div>
 <div class="pager"><button class="btn o sm" data-a="opage" data-d="-1" ${d.page<=1?'disabled':''}>Previous</button><span class="small">Page ${d.page} of ${d.pages}</span><button class="btn o sm" data-a="opage" data-d="1" ${d.page>=d.pages?'disabled':''}>Next</button></div>`:'<p class="mut">No orders match.</p>'}</div>`;
}
async function openOrder(no){
 const o=await api('/api/admin/orders/'+encodeURIComponent(no));
 $('#dr').innerHTML=`<div class="top"><div><h3>${esc(o.order_no)}</h3><span class="mut small">${fmtDate(o.created_at)}</span></div><button class="ib" data-a="close" aria-label="Close">${ic('x')}</button></div>
 <form class="body" data-f="osave" data-no="${esc(o.order_no)}" id="oform">
 <div class="row" style="flex-wrap:wrap">${pill(o.status)}<span class="small"><b>${esc(o.payment_label)}</b> · ${esc(o.payment_status)}${o.payment_ref?` · <code class="k">${esc(o.payment_ref)}</code>`:''}</span></div>
 ${o.payment_status!=='paid'&&o.payment_method==='etransfer'?`<div class="note">Waiting for an Interac e-Transfer of <b>${money(o.total)}</b> with message <b>${esc(o.order_no)}</b>. When it arrives, set the status to <b>Paid</b> and save: stock is taken and the customer gets their confirmation email.</div>`:''}
 <div class="pan"><h3>Customer</h3><dl class="dl"><dt>Name</dt><dd>${esc(o.first_name)} ${esc(o.last_name)}</dd><dt>Email</dt><dd>${esc(o.email)}</dd><dt>Phone</dt><dd>${esc(o.phone)||'—'}</dd>
 <dt>Ship to</dt><dd>${esc(o.address1)}${o.address2?', '+esc(o.address2):''}<br>${esc(o.city)}, ${esc(o.province)} ${esc(o.postal)}<br>${o.country==='CA'?'Canada':'United States'}</dd><dt>Shipping</dt><dd>${esc(o.shipping_method)}</dd></dl></div>
 <div class="pan"><h3>Items</h3>${o.items.map(i=>`<div class="row" style="padding:4px 0"><span>${i.qty} × ${esc(i.name)}${i.size?' · '+esc(i.size):''}</span><span>${money(i.unit_price*i.qty)}</span></div>`).join('')}
 <div style="border-top:1px solid var(--line);margin-top:8px;padding-top:8px"><div class="row mut"><span>Subtotal</span><span>${money(o.subtotal)}</span></div>${o.discount>0?`<div class="row mut"><span>Discount ${esc(o.discount_code||'')}</span><span>−${money(o.discount)}</span></div>`:''}<div class="row mut"><span>Shipping</span><span>${money(o.shipping)}</span></div>${o.tax_lines.map(l=>`<div class="row mut"><span>${esc(l[0])}</span><span>${money(l[1])}</span></div>`).join('')}<div class="row tot"><span>Total</span><span>${money(o.total)}</span></div></div></div>
 <div class="pan"><h3>Fulfilment</h3>
 <div class="fld"><label for="ost">Status</label><select id="ost">${o.statuses.map(s=>`<option ${o.status===s?'selected':''}>${s}</option>`).join('')}</select></div>
 <div class="f2"><div class="fld"><label for="ocar">Carrier</label><select id="ocar">${CARRIERS.map(([k,v])=>`<option value="${k}" ${o.carrier===k?'selected':''}>${v}</option>`).join('')}</select></div><div class="fld"><label for="otr">Tracking number</label><input id="otr" value="${esc(o.tracking_number)}" placeholder="Paste from the shipping label"></div></div>
 ${o.tracking_url?`<a href="${esc(o.tracking_url)}" target="_blank" rel="noopener" class="small">Open carrier tracking</a>`:''}
 <label class="chk"><input type="checkbox" id="onot" checked> Email the customer when it ships</label>
 <div class="fld"><label for="onotes">Internal notes</label><textarea id="onotes" rows="3">${esc(o.notes||'')}</textarea></div></div></form>
 <div class="foot"><button class="btn o" data-a="close">Close</button><button class="btn s" form="oform">Save changes</button></div>`;
 panel(true);
}

/* products */
let prods=[];
async function vProducts(){
 prods=await api('/api/admin/products');
 return `<div class="ahead"><h1>Products</h1><button class="btn p" data-a="pedit" data-id="0">Add product</button></div>
 <div class="pan"><div class="tw"><table class="at stack"><thead><tr><th>Product</th><th>Category</th><th>Price</th><th>Stock</th><th>In store</th><th></th></tr></thead><tbody>${prods.map(p=>{const pp={id:p.id,img:p.image_url,art:p.art,c:[p.color1,p.color2]};return `<tr><td><div style="display:flex;gap:10px;align-items:center"><span class="thumb" style="background:${tint(pp)}">${pic(pp)}</span><span><b>${esc(p.name)}</b><div class="mut small">TT-${String(p.id).padStart(4,'0')}${p.tag?' · '+esc(p.tag):''}</div></span></div></td>
 <td>${esc(CATS[p.category]||p.category)}<div class="mut small">${esc(PETS[p.pet])}</div></td><td>${p.sizes?`${money(p.sizes[0][1])}<div class="mut small">${p.sizes.length} sizes</div>`:money(p.price)}${p.compare_at?`<div class="mut small"><s>${money(p.compare_at)}</s></div>`:''}</td>
 <td><input type="number" min="0" value="${p.stock}" data-c="pstock" data-id="${p.id}" style="max-width:96px;${p.stock<10?'border-color:var(--coral)':''}" aria-label="Stock"></td><td><input type="checkbox" data-c="pactive" data-id="${p.id}" ${p.active?'checked':''} aria-label="Show in store"></td>
 <td style="white-space:nowrap"><button class="btn o sm" data-a="pedit" data-id="${p.id}">Edit</button> <button class="lnk" data-a="pdel" data-id="${p.id}">Delete</button></td></tr>`}).join('')}</tbody></table></div></div>`;
}
function openProduct(id){
 const p=prods.find(x=>x.id===id)||{name:'',category:'food',pet:'dog',price:'',compare_at:'',stock:20,tag:'',description:'',features:[],sizes:null,art:'bag',color1:'#0e4f54',color2:'#ffc845',image_url:'',active:1,sort_order:prods.length};
 const pp={id:id||1,img:p.image_url,art:p.art,c:[p.color1,p.color2]};
 $('#dr').innerHTML=`<div class="top"><h3>${id?'Edit product':'New product'}</h3><button class="ib" data-a="close" aria-label="Close">${ic('x')}</button></div>
 <form class="body" data-f="psave" data-id="${id}" id="pform">
 <div class="fld"><label for="pn">Name</label><input id="pn" required value="${esc(p.name)}"></div>
 <div class="f3"><div class="fld"><label for="pcat">Category</label><select id="pcat">${Object.entries(CATS).map(([k,v])=>`<option value="${k}" ${p.category===k?'selected':''}>${esc(v)}</option>`).join('')}</select></div><div class="fld"><label for="ppet">For</label><select id="ppet">${Object.entries(PETS).map(([k,v])=>`<option value="${k}" ${p.pet===k?'selected':''}>${esc(v)}</option>`).join('')}</select></div><div class="fld"><label for="ptag">Badge</label><select id="ptag">${['','Best seller','New','Deal'].map(t=>`<option value="${t}" ${(p.tag||'')===t?'selected':''}>${t||'None'}</option>`).join('')}</select></div></div>
 <div class="f3"><div class="fld"><label for="pprice">Price (CAD)</label><input id="pprice" type="number" step="0.01" min="0" value="${esc(p.price)}"></div><div class="fld"><label for="pcmp">Was price (optional)</label><input id="pcmp" type="number" step="0.01" min="0" value="${esc(p.compare_at||'')}"></div><div class="fld"><label for="pst">Stock</label><input id="pst" type="number" min="0" value="${esc(p.stock)}"></div></div>
 <div class="fld"><label for="psz">Sizes (optional, one per line as “size: price”)</label><textarea id="psz" rows="3" placeholder="5 kg: 44.99&#10;10 kg: 74.99">${esc((p.sizes||[]).map(s=>s[0]+': '+s[1]).join('\n'))}</textarea><span class="mut small">When sizes are set, the size prices are used instead of the price above.</span></div>
 <div class="fld"><label for="pdesc">Description</label><textarea id="pdesc" rows="4">${esc(p.description)}</textarea></div>
 <div class="fld"><label for="pfeat">Key features (one per line)</label><textarea id="pfeat" rows="3">${esc((p.features||[]).join('\n'))}</textarea></div>
 <div class="pan"><h3>Photo</h3><div style="display:flex;gap:16px;align-items:center;flex-wrap:wrap"><span class="imgprev" id="pimgp" style="background:${tint(pp)}">${pic(pp)}</span><div style="flex:1;display:grid;gap:8px"><input type="file" id="pfile" accept="image/jpeg,image/png,image/webp,image/gif" data-c="upload"><input id="pimg" placeholder="or paste an image URL" value="${esc(p.image_url||'')}"><span class="mut small">Square photos on a plain background look best (at least 800 × 800 px).</span></div></div>
 <div class="f3" style="margin-top:12px"><div class="fld"><label for="part">Illustration if no photo</label><select id="part">${Object.keys(ART).map(k=>`<option ${p.art===k?'selected':''}>${k}</option>`).join('')}</select></div><div class="fld"><label for="pc1">Main colour</label><input id="pc1" type="color" value="${esc(p.color1)}" style="padding:4px"></div><div class="fld"><label for="pc2">Accent colour</label><input id="pc2" type="color" value="${esc(p.color2)}" style="padding:4px"></div></div></div>
 <div class="f2"><div class="fld"><label for="psort">Sort order (lower shows first)</label><input id="psort" type="number" value="${esc(p.sort_order)}"></div><label class="chk" style="align-self:end;margin-bottom:12px"><input type="checkbox" id="pact" ${p.active?'checked':''}> Show in store</label></div></form>
 <div class="foot"><button class="btn o" data-a="close">Cancel</button><button class="btn s" form="pform">Save product</button></div>`;
 panel(true);
}

/* customers */
async function vCustomers(){
 const [c,s]=await Promise.all([api('/api/admin/customers'),api('/api/admin/subscribers')]);
 cache.subs=s;
 return `<div class="ahead"><h1>Customers</h1><span class="mut">${c.length} customer${c.length===1?'':'s'}</span></div>
 <div class="pan">${c.length?`<div class="tw"><table class="at stack"><thead><tr><th>Customer</th><th>Location</th><th>Orders</th><th>Spent</th><th>Last order</th></tr></thead><tbody>${c.map(x=>`<tr><td><b>${esc(x.name)}</b><div class="mut small">${esc(x.email)}</div></td><td>${esc(x.city)}, ${esc(x.province)}</td><td>${x.orders}</td><td><b>${money(x.spent)}</b></td><td>${day(x.last_order)}</td></tr>`).join('')}</tbody></table></div>`:'<p class="mut">Customers appear here after their first order.</p>'}</div>
 <div class="pan" style="margin-top:16px"><div class="row"><h3>Newsletter subscribers (${s.length})</h3>${s.length?'<button class="btn o sm" data-a="copysubs">Copy all emails</button>':''}</div>
 ${s.length?`<p class="small" style="word-break:break-word">${s.slice(0,40).map(x=>esc(x.email)).join(', ')}${s.length>40?' …':''}</p>`:'<p class="mut small">No subscribers yet.</p>'}</div>`;
}

/* discounts */
async function vDiscounts(){
 const d=await api('/api/admin/discounts');
 return `<div class="ahead"><h1>Discount codes</h1></div>
 <form class="pan" data-f="dadd" style="display:flex;gap:12px;flex-wrap:wrap;align-items:end;margin-bottom:16px"><div class="fld" style="margin:0;flex:1 1 180px"><label for="dcode">Code</label><input id="dcode" required placeholder="SPRING15" style="text-transform:uppercase"></div><div class="fld" style="margin:0;flex:0 1 140px"><label for="dpct">Percent off</label><input id="dpct" type="number" min="1" max="100" step="0.5" required></div><button class="btn p">Add code</button></form>
 <div class="pan">${d.length?`<div class="tw"><table class="at stack"><thead><tr><th>Code</th><th>Discount</th><th>Times used</th><th>Active</th><th></th></tr></thead><tbody>${d.map(x=>`<tr><td><b>${esc(x.code)}</b></td><td>${+x.percent}% off</td><td>${x.uses}</td><td><input type="checkbox" data-c="dact" data-id="${x.id}" ${x.active?'checked':''} aria-label="Active"></td><td><button class="lnk" data-a="ddel" data-id="${x.id}">Delete</button></td></tr>`).join('')}</tbody></table></div>`:'<p class="mut">No codes yet.</p>'}</div>`;
}

/* shipping */
let ship=null;
async function vShipping(){
 const s=await api('/api/admin/settings');ship=s.shipping;
 return `<div class="ahead"><h1>Shipping</h1><button class="btn p" form="sform">Save shipping</button></div>
 <div class="note">These rates show at checkout. Buy labels in your Canada Post, Purolator or UPS account, then paste the tracking number into the order: the customer is emailed and can follow it on the tracking page.</div>
 <form id="sform" data-f="ssave"><div class="cardset"><div class="pan"><h3>Free shipping</h3><div class="f2"><div class="fld"><label for="fca">Canada, orders over (CAD)</label><input id="fca" type="number" min="0" step="1" value="${ship.freeCA}"></div><div class="fld"><label for="fus">United States, orders over (CAD)</label><input id="fus" type="number" min="0" step="1" value="${ship.freeUS}"></div></div><p class="mut small">Applies to methods ticked “Free”. Use 0 to turn free shipping off.</p></div>
 <div class="pan"><h3>Dispatch note</h3><div class="fld"><label for="hn">Shown on the help page</label><textarea id="hn" rows="3">${esc(ship.handlingNote||'')}</textarea></div></div></div>
 <div class="pan" style="margin-top:16px"><div class="row"><h3>Methods</h3><button type="button" class="btn o sm" data-a="madd">Add method</button></div>
 <div class="mrow mhead"><span>Name</span><span>Ships to</span><span>Delivery time</span><span>Rate</span><span>Carrier</span><span>Free</span><span>On</span><span></span></div>
 <div id="mlist">${ship.methods.map(mRow).join('')}</div></div></form>`;
}
const mRow=(m,i)=>`<div class="mrow" data-i="${i}"><input class="m-name" value="${esc(m.name)}" aria-label="Name" required><select class="m-country" aria-label="Ships to"><option ${m.country==='CA'?'selected':''}>CA</option><option ${m.country==='US'?'selected':''}>US</option></select><input class="m-eta" value="${esc(m.eta)}" aria-label="Delivery time"><input class="m-price" type="number" step="0.01" min="0" value="${m.price}" aria-label="Rate"><select class="m-carrier" aria-label="Carrier">${CARRIERS.map(([k,v])=>`<option value="${k}" ${m.carrier===k?'selected':''}>${v}</option>`).join('')}</select><input type="checkbox" class="m-free" ${m.free?'checked':''} aria-label="Free eligible"><input type="checkbox" class="m-on" ${m.on?'checked':''} aria-label="Enabled"><button type="button" class="lnk" data-a="mdel" aria-label="Remove">${ic('x')}</button><input type="hidden" class="m-id" value="${esc(m.id||'')}"></div>`;
const readMethods=()=>[...document.querySelectorAll('#mlist .mrow')].map(r=>({id:r.querySelector('.m-id').value,name:r.querySelector('.m-name').value,country:r.querySelector('.m-country').value,eta:r.querySelector('.m-eta').value,price:+r.querySelector('.m-price').value,carrier:r.querySelector('.m-carrier').value,free:r.querySelector('.m-free').checked,on:r.querySelector('.m-on').checked}));

/* payments */
async function vPayments(){
 const [s,k]=await Promise.all([api('/api/admin/settings'),api('/api/admin/keys')]),p=s.payments,i=s.integrations;
 const st=(ok,txt)=>`<span class="stat ${ok?'on':''}">${ok?ic('check'):''}${txt}</span>`;
 const key=(id,label,hint='',secret=false,ph='')=>{const f=k[id];const lock=f.lockedByEnv?'<span class="lock"> · set in hosting panel</span>':'';
  return `<div class="fld"><label for="k_${id}">${label}${lock}</label><input id="k_${id}" ${secret?'type="password" autocomplete="new-password"':'autocomplete="off"'} ${f.lockedByEnv?'disabled':''} value="${secret?'':esc(f.value)}" placeholder="${secret&&f.set?'Saved: '+esc(f.masked)+' (leave blank to keep)':esc(ph)}">${hint?`<small>${hint}</small>`:''}</div>`};
 return `<div class="ahead"><h1>Payments</h1></div>
 <div class="cardset"><div class="pan"><h3>Connections</h3>
 <div class="int"><span><b>Stripe</b><div class="mut small">Cards, Apple Pay, Google Pay</div></span>${st(i.stripe,i.stripe?i.stripeMode+' mode':'Not connected')}</div>
 <div class="int"><span><b>Stripe webhook</b><div class="mut small">${esc(i.appUrl)}/api/webhooks/stripe</div></span>${st(i.stripeWebhook,i.stripeWebhook?'Connected':'Recommended')}</div>
 <div class="int"><span><b>PayPal</b></span>${st(i.paypal,i.paypal?i.paypalMode:'Not connected')}</div>
 <div class="int"><span><b>Order emails</b></span>${st(i.email,i.email?'Connected':'Not connected')}</div></div>
 <form class="pan" data-f="paysave"><h3>Payment methods at checkout</h3>
 <label class="chk"><input type="checkbox" id="pcard" ${p.card?'checked':''}> Card, Apple Pay &amp; Google Pay (Stripe)</label>
 <label class="chk"><input type="checkbox" id="ppp" ${p.paypal?'checked':''}> PayPal</label>
 <label class="chk"><input type="checkbox" id="pet" ${p.etransfer?'checked':''}> Interac e-Transfer</label>
 <div class="fld" style="margin-top:10px"><label for="petm">e-Transfer email</label><input id="petm" type="email" value="${esc(p.etransferEmail)}" placeholder="payments@tailtrail.co"></div>
 <div class="fld"><label for="petn">e-Transfer instructions</label><textarea id="petn" rows="3">${esc(p.etransferNote)}</textarea></div>
 <p class="mut small">A method shows at checkout only when it is ticked here and connected.</p><button class="btn s">Save payment settings</button></form></div>
 <form class="pan keys" data-f="keysave" style="margin-top:18px"><h3>API keys</h3>
 <p class="mut small" style="margin-top:0">Saved privately on your server, never shown in full again. Leave a secret field blank to keep what is saved.</p>
 <div class="cardset">
 <div><h4>Stripe</h4>${key('stripeSecret','Secret key','Stripe dashboard → Developers → API keys. Starts with sk_live_ (or sk_test_ to try it out).',true,'sk_live_…')}
 ${key('stripeWebhookSecret','Webhook signing secret','Developers → Webhooks → add endpoint '+esc(i.appUrl)+'/api/webhooks/stripe, event checkout.session.completed. Starts with whsec_.',true,'whsec_…')}</div>
 <div><h4>PayPal</h4>${key('paypalClientId','Client ID','developer.paypal.com → Apps &amp; Credentials → your app.',false)}
 ${key('paypalSecret','Secret','',true)}
 <div class="fld"><label for="k_paypalMode">Mode${k.paypalMode.lockedByEnv?'<span class="lock"> · set in hosting panel</span>':''}</label><select id="k_paypalMode" ${k.paypalMode.lockedByEnv?'disabled':''}><option value="live" ${k.paypalMode.value==='live'?'selected':''}>Live (real payments)</option><option value="sandbox" ${k.paypalMode.value!=='live'?'selected':''}>Sandbox (testing)</option></select></div></div>
 <div><h4>Order emails</h4>${key('smtpHost','Email server','Hostinger email: smtp.hostinger.com',false,'smtp.hostinger.com')}
 ${key('smtpPort','Port','Usually 465',false,'465')}
 ${key('smtpUser','Email address','The mailbox that sends order emails, e.g. orders@tailtrail.co',false,'orders@tailtrail.co')}
 ${key('smtpPassword','Mailbox password','',true)}
 ${key('notifyEmail','Send new-order alerts to','Leave blank to use the store email',false)}</div>
 <div><h4>Website</h4>${key('appUrl','Website address','Used in links inside emails and payment pages',false,'https://tailtrail.co')}</div>
 </div>
 <div class="row" style="gap:10px;justify-content:flex-start;margin-top:8px"><button class="btn s">Save keys</button>${i.email?'<button type="button" class="btn" data-a="testmail">Send a test email</button>':''}</div></form>`;
}

/* settings & account */
async function vSettings(){
 const s=(await api('/api/admin/settings')).store;
 const f=(id,l,v,t='text')=>`<div class="fld"><label for="${id}">${l}</label><input id="${id}" type="${t}" value="${esc(v)}"></div>`;
 return `<div class="ahead"><h1>Store settings</h1></div><form class="pan" data-f="storesave" style="max-width:820px">
 <div class="f2">${f('sn','Store name',s.name)}${f('se','Customer email',s.email,'email')}</div><div class="f2">${f('sp','Phone',s.phone)}${f('sa','Business address',s.address)}</div>
 ${f('sann','Announcement bar (leave empty to hide)',s.announcement)}
 <h3 style="margin:10px 0 12px">Trademark</h3><div class="f3">${f('stm','Registration number',s.trademark)}${f('sap','Application number',s.application)}${f('srg','Registration date',s.registered)}</div>
 <button class="btn s">Save settings</button></form>`;
}
async function vAccount(){
 const a=await api('/api/admin/admins');
 return `<div class="ahead"><h1>Account</h1></div><div class="cardset">
 <form class="pan" data-f="pw"><h3>Change your password</h3><div class="fld"><label for="pw1">Current password</label><input id="pw1" type="password" autocomplete="current-password" required></div><div class="fld"><label for="pw2">New password (10+ characters)</label><input id="pw2" type="password" autocomplete="new-password" minlength="10" required></div><button class="btn s">Update password</button></form>
 <div class="pan"><h3>Admin users</h3>${a.map(x=>`<div class="row small" style="padding:6px 0"><span><b>${esc(x.email)}</b> ${esc(x.name)}</span><span class="mut">${x.last_login_at?'Last in '+day(x.last_login_at):'Never signed in'}</span></div>`).join('')}
 <form data-f="addadmin" style="margin-top:14px;display:grid;gap:8px"><input id="nae" type="email" placeholder="Email" required aria-label="New admin email"><input id="nap" type="password" placeholder="Password (10+ characters)" minlength="10" required aria-label="New admin password" autocomplete="new-password"><button class="btn o sm">Add admin</button></form></div></div>`;
}

/* router */
const VIEWS={dashboard:vDashboard,orders:vOrders,products:vProducts,customers:vCustomers,discounts:vDiscounts,shipping:vShipping,payments:vPayments,settings:vSettings,account:vAccount};
async function go(){
 if(!me){root.innerHTML=loginView();return}
 const tab=VIEWS[location.hash.slice(1)]?location.hash.slice(1):'dashboard';
 if(!$('#main'))root.innerHTML=shell(tab,'<div class="loading"><span class="spin"></span></div>');
 else document.querySelectorAll('.adm-w aside a.n').forEach(a=>a.classList.toggle('on',a.getAttribute('href')==='#'+tab));
 try{$('#main').innerHTML=await VIEWS[tab]()}
 catch(e){if(e.status===401){me=null;go();return}$('#main').innerHTML=`<div class="alert">${esc(e.message)}</div>`}
}
const refresh=()=>go();

document.addEventListener('click',async e=>{
 const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a;
 try{
 if(a==='close')panel(false);
 else if(a==='logout'){e.preventDefault();await api('/api/admin/logout',{method:'POST'});me=null;root.innerHTML=loginView()}
 else if(a==='testmail'){b.disabled=true;try{await api('/api/admin/keys/test-email',{method:'POST'});toast('Test email sent to '+me.email)}finally{b.disabled=false}}
 else if(a==='order')await openOrder(b.dataset.no);
 else if(a==='opage'){of.page+= +b.dataset.d;refresh()}
 else if(a==='pedit')openProduct(+b.dataset.id);
 else if(a==='pdel'){const p=prods.find(x=>x.id===+b.dataset.id);if(b.dataset.sure){await api('/api/admin/products/'+b.dataset.id,{method:'DELETE'});toast('Deleted '+p.name);refresh()}else{b.dataset.sure=1;b.textContent='Click again to delete';setTimeout(()=>{if(b.isConnected){delete b.dataset.sure;b.textContent='Delete'}},4000)}}
 else if(a==='ddel'){await api('/api/admin/discounts/'+b.dataset.id,{method:'DELETE'});refresh()}
 else if(a==='copysubs'){try{await navigator.clipboard.writeText(cache.subs.map(x=>x.email).join(', '));toast('Emails copied')}catch(err){toast('Copy not allowed by this browser')}}
 else if(a==='madd'){ $('#mlist').insertAdjacentHTML('beforeend',mRow({name:'',country:'CA',eta:'',price:0,carrier:'canadapost',free:false,on:true},Date.now()))}
 else if(a==='mdel')b.closest('.mrow').remove();
 }catch(err){toast(err.message)}
});
document.addEventListener('change',async e=>{
 const t=e.target,c=t.dataset.c;if(!c)return;
 try{
 if(c==='pstock'){await api('/api/admin/products/'+t.dataset.id,{method:'PATCH',body:{stock:+t.value}});toast('Stock updated')}
 else if(c==='pactive'){await api('/api/admin/products/'+t.dataset.id,{method:'PATCH',body:{active:t.checked}});toast(t.checked?'Now visible in the store':'Hidden from the store')}
 else if(c==='dact'){await api('/api/admin/discounts/'+t.dataset.id,{method:'PATCH',body:{active:t.checked}});toast('Saved')}
 else if(c==='upload'&&t.files[0]){const fd=new FormData();fd.append('image',t.files[0]);toast('Uploading…');
  const r=await fetch('/api/admin/upload',{method:'POST',body:fd,credentials:'same-origin'});const d=await r.json();if(!r.ok)throw new Error(d.error||'Upload failed');
  $('#pimg').value=d.url;$('#pimgp').innerHTML=`<img src="${esc(d.url)}" alt="">`;toast('Photo uploaded. Save the product to keep it.')}
 }catch(err){toast(err.message)}
});
document.addEventListener('submit',async e=>{
 const f=e.target.dataset.f;if(!f)return;e.preventDefault();const v=id=>(document.getElementById(id)?.value||'').trim(),ck=id=>!!document.getElementById(id)?.checked;
 const btn=e.target.querySelector('button:not([type=button])')||document.querySelector(`[form="${e.target.id}"]`);if(btn)btn.disabled=true;
 try{
 if(f==='login'){try{me=await api('/api/admin/login',{method:'POST',body:{email:v('le'),password:v('lp')}});go()}catch(err){root.innerHTML=loginView(err.message)}}
 else if(f==='ofilter'){of.q=v('oq');of.status=v('os');of.page=1;refresh()}
 else if(f==='osave'){const r=await api('/api/admin/orders/'+encodeURIComponent(e.target.dataset.no),{method:'PATCH',body:{status:v('ost'),carrier:v('ocar'),tracking_number:v('otr'),notes:document.getElementById('onotes').value,notify:ck('onot')}});
  toast(`Saved · ${r.status}${r.emailed?' · customer emailed':''}`);panel(false);refresh()}
 else if(f==='psave'){const id=+e.target.dataset.id;
  const sizes=v('psz').split('\n').map(l=>l.split(':').map(x=>x.trim())).filter(x=>x[0]&&x[1]&&!isNaN(+x[1])).map(x=>[x[0],+x[1]]);
  const body={name:v('pn'),category:v('pcat'),pet:v('ppet'),tag:v('ptag'),price:+v('pprice')||0,compare_at:+v('pcmp')||0,stock:+v('pst')||0,sizes,description:document.getElementById('pdesc').value,features:document.getElementById('pfeat').value.split('\n'),image_url:v('pimg'),art:v('part'),color1:v('pc1'),color2:v('pc2'),sort_order:+v('psort')||0,active:ck('pact')};
  await api('/api/admin/products'+(id?'/'+id:''),{method:id?'PUT':'POST',body});toast('Product saved');panel(false);refresh()}
 else if(f==='dadd'){await api('/api/admin/discounts',{method:'POST',body:{code:v('dcode'),percent:+v('dpct')}});toast('Code added');refresh()}
 else if(f==='ssave'){await api('/api/admin/settings/shipping',{method:'PUT',body:{freeCA:+v('fca'),freeUS:+v('fus'),handlingNote:v('hn'),methods:readMethods()}});toast('Shipping saved');refresh()}
 else if(f==='keysave'){const body={};for(const el of e.target.querySelectorAll('[id^="k_"]:not([disabled])'))body[el.id.slice(2)]=el.value.trim();
  await api('/api/admin/keys',{method:'PUT',body});toast('Keys saved');refresh()}
 else if(f==='paysave'){await api('/api/admin/settings/payments',{method:'PUT',body:{card:ck('pcard'),paypal:ck('ppp'),etransfer:ck('pet'),etransferEmail:v('petm'),etransferNote:v('petn')}});toast('Payment settings saved');refresh()}
 else if(f==='storesave'){await api('/api/admin/settings/store',{method:'PUT',body:{name:v('sn'),email:v('se'),phone:v('sp'),address:v('sa'),announcement:v('sann'),trademark:v('stm'),application:v('sap'),registered:v('srg')}});toast('Settings saved')}
 else if(f==='pw'){await api('/api/admin/password',{method:'POST',body:{current:v('pw1'),next:v('pw2')}});e.target.reset();toast('Password updated')}
 else if(f==='addadmin'){await api('/api/admin/admins',{method:'POST',body:{email:v('nae'),password:v('nap')}});toast('Admin added');refresh()}
 }catch(err){toast(err.message)}finally{if(btn&&btn.isConnected)btn.disabled=false}
});
document.addEventListener('keydown',e=>{if(e.key==='Escape')panel(false)});
addEventListener('hashchange',go);
(async()=>{try{me=await api('/api/admin/me')}catch(e){me=null}go()})();
}
