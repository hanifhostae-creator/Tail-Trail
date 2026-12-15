/* Tail Trail admin panel */
{
const root=$('#root');
let me=null,cache={},tt;
const toast=m=>{const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('on'),2600)};
const fmtDate=d=>new Date(d).toLocaleString('en-CA',{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'});
const day=d=>new Date(d).toLocaleDateString('en-CA',{month:'short',day:'numeric',year:'numeric'});
const pill=s=>`<span class="pill ${esc(String(s).split(' ')[0])}">${esc(s)}</span>`;
let CARRIERS=[['canadapost','Canada Post'],['purolator','Purolator'],['ups','UPS'],['fedex','FedEx'],['canpar','Canpar'],['intelcom','Intelcom'],['dhl','DHL Express'],['usps','USPS'],['','Other']];
const NAV=[['dashboard','Dashboard','grid'],['analytics','Analytics','chart'],['orders','Orders','box'],['products','Products','tag'],['inventory','Inventory','layers'],['seo','SEO','globe'],['customers','Customers','paw'],['discounts','Discount codes','pct'],['shipping','Shipping','truck'],['payments','Payments','card'],['settings','Site settings','store'],['account','Account','gear']];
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
 return `<div class="ahead"><div><h1>Orders</h1><span class="mut">${d.total} order${d.total===1?'':'s'}</span></div><div class="btnrow0"><a class="btn o sm" href="/api/admin/export/orders.csv">${ic('download')} Export CSV</a><a class="btn o sm" href="/api/admin/export/customers.csv">${ic('user')} Customers CSV</a></div></div>
 <div class="pan"><form class="afilt" data-f="ofilter"><input id="oq" type="search" placeholder="Search order, name, email or city" value="${esc(of.q)}" aria-label="Search orders"><select id="os" aria-label="Status"><option value="all">All statuses</option>${d.statuses.map(s=>`<option ${of.status===s?'selected':''}>${s}</option>`).join('')}</select><button class="btn s sm">Search</button></form>
 ${d.rows.length?`<div class="tw"><table class="at stack"><thead><tr><th>Order</th><th>Date</th><th>Customer</th><th>Ship to</th><th>Items</th><th>Total</th><th>Payment</th><th>Status</th></tr></thead><tbody>${d.rows.map(o=>`<tr class="click" data-a="order" data-no="${esc(o.order_no)}"><td><b>${esc(o.order_no)}</b></td><td>${fmtDate(o.created_at)}</td><td>${esc(o.first_name)} ${esc(o.last_name)}<div class="mut small">${esc(o.email)}</div></td><td>${esc(o.city)}, ${esc(o.province)}<div class="mut small">${esc(o.shipping_method)}</div></td><td>${o.items||0}</td><td><b>${money(o.total)}</b></td><td>${esc(o.payment_label)}<div class="mut small">${esc(o.payment_status)}</div></td><td>${pill(o.status)}</td></tr>`).join('')}</tbody></table></div>
 <div class="pager"><button class="btn o sm" data-a="opage" data-d="-1" ${d.page<=1?'disabled':''}>Previous</button><span class="small">Page ${d.page} of ${d.pages}</span><button class="btn o sm" data-a="opage" data-d="1" ${d.page>=d.pages?'disabled':''}>Next</button></div>`:'<p class="mut">No orders match.</p>'}</div>`;
}
async function openOrder(no){
 const o=await api('/api/admin/orders/'+encodeURIComponent(no));
 if(o.carriers)CARRIERS=[...Object.entries(o.carriers),['','Other']];
 $('#dr').innerHTML=`<div class="top"><div><h3>${esc(o.order_no)}</h3><span class="mut small">${fmtDate(o.created_at)}</span></div><button class="ib" data-a="close" aria-label="Close">${ic('x')}</button></div>
 <form class="body" data-f="osave" data-no="${esc(o.order_no)}" id="oform">
 <div class="row" style="flex-wrap:wrap">${pill(o.status)}<span class="small"><b>${esc(o.payment_label)}</b> · ${esc(o.payment_status)}${o.payment_ref?` · <code class="k">${esc(o.payment_ref)}</code>`:''}</span></div>
 ${o.payment_status!=='paid'&&o.payment_method==='etransfer'?`<div class="note">Waiting for an Interac e-Transfer of <b>${money(o.total)}</b> with message <b>${esc(o.order_no)}</b>. When it arrives, set the status to <b>Paid</b> and save: stock is taken and the customer gets their confirmation email.</div>`:''}
 ${o.payment_method==='cod'&&o.payment_status!=='paid'?`<div class="note"><b>Cash on delivery.</b> Collect <b>${money(o.total)}</b> on delivery${+o.cod_fee?` (includes a ${money(o.cod_fee)} COD fee)`:''}. Stock is already reserved. Add the tracking number to ship it; when you set it to <b>Delivered</b> it is marked paid.</div>`:''}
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
let prods=[],sel=new Set(),pq='';
const pp_=p=>({id:p.id,img:p.image_url,art:p.art,c:[p.color1,p.color2]});
async function vProducts(){
 const [list,seo]=await Promise.all([api('/api/admin/products'),api('/api/admin/seo-check')]);prods=list;
 const sc=Object.fromEntries(seo.map(x=>[x.id,x.score]));
 const L=prods.filter(p=>!pq||(p.name+' '+(p.sku||'')+' '+(p.brand||'')).toLowerCase().includes(pq.toLowerCase()));
 sel=new Set([...sel].filter(id=>prods.some(p=>p.id===id)));
 return `<div class="ahead"><div><h1>Products</h1><span class="mut">${prods.length} products · ${prods.filter(p=>p.active).length} in store</span></div><div class="btnrow0"><a class="btn o sm" href="/api/admin/export/products.csv">${ic('download')} Export CSV</a><button class="btn p" data-a="pedit" data-id="0">${ic('tag')} Add product</button></div></div>
 <div class="pan"><div class="afilt"><input type="search" id="pqs" placeholder="Search name, SKU or brand" value="${esc(pq)}" data-c="pq" aria-label="Search products"></div>
 <div class="bulk${sel.size?' on':''}" id="bulk"><b id="bn">${sel.size} selected</b><select id="bact" aria-label="Bulk action"><option value="show">Show in store</option><option value="hide">Hide from store</option><option value="category">Move to category…</option><option value="tag">Set badge…</option><option value="price">Change price by %…</option><option value="delete">Delete</option></select>
 <select id="bcat" aria-label="Category" hidden>${CATLIST.map(c=>`<option value="${esc(c.k)}">${esc(c.name)}</option>`).join('')}</select><select id="btag" aria-label="Badge" hidden>${['','Best seller','New','Deal'].map(t=>`<option value="${t}">${t||'No badge'}</option>`).join('')}</select><input id="bpct" type="number" placeholder="e.g. -10 or 15" aria-label="Percent" hidden style="max-width:140px"><button class="btn s sm" data-a="bulk">Apply</button></div>
 <div class="tw"><table class="at stack"><thead><tr><th><input type="checkbox" data-c="pall" aria-label="Select all"></th><th>Product</th><th>Category</th><th>Price</th><th>Stock</th><th>SEO</th><th>In store</th><th></th></tr></thead><tbody>${L.map(p=>{const s=sc[p.id];const low=p.low_stock??10;return `<tr><td><input type="checkbox" data-c="psel" data-id="${p.id}" ${sel.has(p.id)?'checked':''} aria-label="Select"></td><td><div style="display:flex;gap:10px;align-items:center"><span class="thumb" style="background:${tint(pp_(p))}">${pic(pp_(p))}</span><span><b>${esc(p.name)}</b><div class="mut small">${esc(p.sku||'')}${p.brand?' · '+esc(p.brand):''}${p.tag?' · '+esc(p.tag):''}</div></span></div></td>
 <td>${esc(CATS[p.category]||p.category)}<div class="mut small">${esc(PETS[p.pet])}</div></td><td>${p.sizes?`${money(p.sizes[0][1])}<div class="mut small">${p.sizes.length} sizes</div>`:money(p.price)}${p.compare_at?`<div class="mut small"><s>${money(p.compare_at)}</s></div>`:''}</td>
 <td><input type="number" min="0" value="${p.stock}" data-c="pstock" data-id="${p.id}" style="max-width:90px;${p.stock<=low?'border-color:var(--coral)':''}" aria-label="Stock"></td>
 <td>${s==null?'<span class="mut small">Hidden</span>':`<span class="score ${s>=80?'g':s>=50?'m':'b'}">${s}</span>`}</td>
 <td><input type="checkbox" data-c="pactive" data-id="${p.id}" ${p.active?'checked':''} aria-label="Show in store"></td>
 <td style="white-space:nowrap"><button class="btn o sm" data-a="pedit" data-id="${p.id}">Edit</button> <a class="lnk" href="/p/${esc(p.slug)}" target="_blank" rel="noopener">View</a> <button class="lnk" data-a="pdel" data-id="${p.id}">Delete</button></td></tr>`}).join('')}</tbody></table></div></div>`;
}
let pimgs=[];
function openProduct(id){
 const p=prods.find(x=>x.id===id)||{name:'',slug:'',category:'food',pet:'dog',price:'',compare_at:'',stock:20,tag:'',description:'',features:[],sizes:null,art:'bag',color1:'#0e4f54',color2:'#ffc845',image_url:'',images:[],active:1,sort_order:prods.length,sku:'',barcode:'',brand:'Tail Trail',weight_g:'',cost:'',low_stock:'',meta_title:'',meta_description:'',keywords:'',image_alt:''};
 pimgs=[...(p.images||[])];
 const pp=pp_({...p,id:id||1});
 const f=(id_,l,v,t='text',x='')=>`<div class="fld"><label for="${id_}">${l}</label><input id="${id_}" type="${t}" value="${esc(v??'')}" ${x}></div>`;
 $('#dr').innerHTML=`<div class="top"><h3>${id?'Edit product':'New product'}</h3><button class="ib" data-a="close" aria-label="Close">${ic('x')}</button></div>
 <form class="body" data-f="psave" data-id="${id}" id="pform">
 <div class="ptabs2" role="tablist">${[['g','Details'],['m','Photos'],['i','Inventory'],['s','SEO']].map(([k,v],i)=>`<button type="button" data-a="ptab" data-k="${k}" class="${i?'':'on'}">${v}</button>`).join('')}</div>
 <section data-t="g">
 ${f('pn','Name',p.name,'text','required maxlength="190" data-c="seoprev"')}
 <div class="f3"><div class="fld"><label for="pcat">Category</label><select id="pcat">${CATLIST.map(c=>`<option value="${esc(c.k)}" ${p.category===c.k?'selected':''}>${esc(c.name)}</option>`).join('')}</select></div><div class="fld"><label for="ppet">For</label><select id="ppet">${Object.entries(PETS).map(([k,v])=>`<option value="${k}" ${p.pet===k?'selected':''}>${esc(v)}</option>`).join('')}</select></div><div class="fld"><label for="ptag">Badge</label><select id="ptag">${['','Best seller','New','Deal'].map(t=>`<option value="${t}" ${(p.tag||'')===t?'selected':''}>${t||'None'}</option>`).join('')}</select></div></div>
 <div class="f3">${f('pprice','Price (CAD)',p.price,'number','step="0.01" min="0"')}${f('pcmp','Was price (optional)',p.compare_at||'','number','step="0.01" min="0"')}${f('pbrand','Brand',p.brand||'')}</div>
 <div class="fld"><label for="psz">Sizes (optional, one per line as “size: price”)</label><textarea id="psz" rows="3" placeholder="5 kg: 44.99&#10;10 kg: 74.99">${esc((p.sizes||[]).map(s=>s[0]+': '+s[1]).join('\n'))}</textarea><span class="mut small">When sizes are set, the size prices are used instead of the price above.</span></div>
 <div class="fld"><label for="pdesc">Description <span class="cnt" id="cdesc"></span></label><textarea id="pdesc" rows="5" data-c="seoprev">${esc(p.description)}</textarea><span class="mut small">Aim for 150+ words: what it is, who it’s for, ingredients or materials, sizing and care. Good descriptions rank better on Google.</span></div>
 <div class="fld"><label for="pfeat">Key features (one per line)</label><textarea id="pfeat" rows="4">${esc((p.features||[]).join('\n'))}</textarea></div>
 <div class="f2"><div class="fld"><label for="psort">Sort order (lower shows first)</label><input id="psort" type="number" value="${esc(p.sort_order)}"></div><label class="chk" style="align-self:end;margin-bottom:12px"><input type="checkbox" id="pact" ${p.active?'checked':''}> Show in store</label></div>
 </section>
 <section data-t="m" hidden>
 <div class="pan"><h3>Main photo</h3><div style="display:flex;gap:16px;align-items:center;flex-wrap:wrap"><span class="imgprev" id="pimgp" style="background:${tint(pp)}">${pic(pp)}</span><div style="flex:1;display:grid;gap:8px"><input type="file" id="pfile" accept="image/jpeg,image/png,image/webp,image/gif" data-c="upload"><input id="pimg" placeholder="or paste an image URL (https://…)" value="${esc(p.image_url||'')}"><span class="mut small">Square photos on a plain background look best (at least 1000 × 1000 px, under 4 MB).</span></div></div>
 ${f('palt','Photo alt text (describes the photo for Google and screen readers)',p.image_alt||'','text','maxlength="200" placeholder="e.g. Bag of Tail Trail salmon dog food, 5 kg"')}</div>
 <div class="pan"><h3>Gallery</h3><p class="mut small" style="margin-top:0">Extra photos shown on the product page (up to 8). Add close-ups, the back of the pack, and the product in use.</p><div class="gal2" id="gal2"></div><input type="file" id="gfile" accept="image/jpeg,image/png,image/webp,image/gif" data-c="gupload" multiple></div>
 <div class="pan"><h3>Illustration if no photo</h3><div class="f3"><div class="fld"><label for="part">Style</label><select id="part">${Object.keys(ART).map(k=>`<option ${p.art===k?'selected':''}>${k}</option>`).join('')}</select></div><div class="fld"><label for="pc1">Main colour</label><input id="pc1" type="color" value="${esc(p.color1)}" style="padding:4px"></div><div class="fld"><label for="pc2">Accent colour</label><input id="pc2" type="color" value="${esc(p.color2)}" style="padding:4px"></div></div></div>
 </section>
 <section data-t="i" hidden>
 <div class="f2">${f('psku','SKU',p.sku||'','text','placeholder="Filled in automatically if empty"')}${f('pbar','Barcode (UPC / EAN)',p.barcode||'')}</div>
 <div class="f3">${f('pst','Stock on hand',p.stock,'number','min="0"')}${f('plow','Low-stock alert at',p.low_stock??'','number','min="0" placeholder="Default"')}${f('pcost','Cost per item (CAD)',p.cost||'','number','step="0.01" min="0" data-c="margin"')}</div>
 <div class="f2">${f('pw','Shipping weight (grams)',p.weight_g||'','number','min="0"')}<div class="fld"><label>Margin</label><div id="pmargin" class="mut" style="padding-top:10px"></div></div></div>
 ${id?`<button type="button" class="btn o sm" data-a="ilog" data-id="${id}">${ic('clock')} Stock history</button>`:''}
 </section>
 <section data-t="s" hidden>
 <div class="serp" id="serp"></div>
 ${f('pslug','URL handle',p.slug||'','text','maxlength="190" data-c="seoprev" placeholder="made from the name if empty"')}
 <div class="fld"><label for="pmt">Meta title <span class="cnt" id="cmt"></span></label><input id="pmt" value="${esc(p.meta_title||'')}" maxlength="160" data-c="seoprev" placeholder="${esc(p.name?p.name+' | Tail Trail':'')}"><span class="mut small">50–60 characters. Put the main keyword first.</span></div>
 <div class="fld"><label for="pmd">Meta description <span class="cnt" id="cmd"></span></label><textarea id="pmd" rows="3" maxlength="320" data-c="seoprev">${esc(p.meta_description||'')}</textarea><span class="mut small">70–160 characters. Say what it is and why to buy it here.</span></div>
 ${f('pkw','Focus keywords (comma separated)',p.keywords||'','text','maxlength="300" data-c="seoprev" placeholder="grain-free dog food, salmon dog food canada"')}
 <div class="seochk" id="seochk"></div>
 </section></form>
 <div class="foot"><button class="btn o" data-a="close">Cancel</button><button class="btn s" form="pform">Save product</button></div>`;
 panel(true);gallery();seoPrev();
}
function gallery(){const g=$('#gal2');if(!g)return;g.innerHTML=pimgs.map((u,i)=>`<span class="gi"><img src="${esc(u)}" alt=""><button type="button" data-a="gdel" data-i="${i}" aria-label="Remove">${ic('x')}</button></span>`).join('')||'<span class="mut small">No gallery photos yet.</span>'}
function seoPrev(){
 const v=id=>(document.getElementById(id)?.value||'').trim();
 const name=v('pn'),title=v('pmt')||(name?name+' | Tail Trail':''),desc=v('pmd')||v('pdesc').slice(0,155),slug=v('pslug')||slugify(name),kw=v('pkw').split(',').map(x=>x.trim().toLowerCase()).filter(Boolean);
 const c=(id,n,lo,hi)=>{const e=document.getElementById(id);if(e){e.textContent=n+' chars';e.className='cnt '+(n>=lo&&n<=hi?'g':n?'m':'')}};
 c('cmt',v('pmt').length,30,60);c('cmd',v('pmd').length,70,160);c('cdesc',v('pdesc').length,400,99999);
 const s=$('#serp');if(s)s.innerHTML=`<span class="u">tailtrail.co › p › ${esc(slug)}</span><b>${esc(title.slice(0,62))}${title.length>62?'…':''}</b><p>${esc(desc.slice(0,160))}${desc.length>160?'…':''}</p>`;
 const k=kw[0]||'',chk=[[title.length>=30&&title.length<=60,'Title is 30–60 characters'],[desc.length>=70&&desc.length<=160,'Meta description is 70–160 characters'],[v('pdesc').length>=400,'Description is 400+ characters'],[!!k,'Focus keyword is set'],[!!k&&title.toLowerCase().includes(k),'Keyword is in the title'],[!!k&&desc.toLowerCase().includes(k),'Keyword is in the meta description'],[!!k&&v('pdesc').toLowerCase().includes(k),'Keyword is in the description'],[!!v('pimg'),'Has a real photo'],[!v('pimg')||!!v('palt'),'Photo has alt text'],[slug.length<=60,'URL is short']];
 const ok=chk.filter(x=>x[0]).length,sc=Math.round(ok/chk.length*100);
 const h=$('#seochk');if(h)h.innerHTML=`<div class="row"><h4>SEO checklist</h4><span class="score ${sc>=80?'g':sc>=50?'m':'b'}">${sc}/100</span></div>${chk.map(([o,t])=>`<div class="ck ${o?'ok':''}">${ic(o?'check':'x')}${t}</div>`).join('')}`;
 const pr=+v('pprice'),co=+v('pcost'),m=$('#pmargin');if(m)m.textContent=pr&&co?`${money(pr-co)} per item · ${Math.round((pr-co)/pr*100)}%`:'Enter price and cost';
}
const slugify=s=>String(s).toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g,'').replace(/&/g,' and ').replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'').slice(0,120);

/* inventory */
let invf='all';
async function vInventory(){
 const d=await api('/api/admin/inventory'),t=d.totals;
 const L=d.rows.filter(r=>invf==='all'||r.status===invf);
 return `<div class="ahead"><div><h1>Inventory</h1><span class="mut">Low-stock alert at ${d.lowDefault} units unless a product has its own level</span></div><div class="btnrow0"><a class="btn o sm" href="/api/admin/export/stock.csv">${ic('download')} Stock history CSV</a></div></div>
 <div class="kpis"><div><span>Units in stock</span><b>${t.units}</b></div><div><span>Stock value (retail)</span><b>${money(t.retail)}</b><span>${t.cost?'At cost '+money(t.cost):'Add costs to see value at cost'}</span></div><div><span>Low stock</span><b style="color:#b07d00">${t.low}</b></div><div><span>Out of stock</span><b style="color:var(--coral)">${t.out}</b></div></div>
 <div class="pan"><div class="tabs" style="margin-bottom:14px">${[['all','All'],['low','Low'],['out','Out of stock'],['ok','In stock']].map(([k,v])=>`<button class="${invf===k?'on':''}" data-a="invf" data-k="${k}">${v}</button>`).join('')}</div>
 <div class="tw"><table class="at stack"><thead><tr><th>Product</th><th>SKU</th><th>Status</th><th>On hand</th><th>Sold 30 days</th><th>Days left</th><th>Adjust</th><th></th></tr></thead><tbody>${L.map(r=>`<tr><td data-l="Product"><div style="display:flex;gap:10px;align-items:center"><span class="thumb" style="background:${tint(pp_(r))}">${pic(pp_(r))}</span><b>${esc(r.name)}</b></div></td><td data-l="SKU">${esc(r.sku||'')}</td><td data-l="Status"><span class="ist ${r.status}">${{out:'Out of stock',low:'Low',ok:'In stock'}[r.status]}</span></td><td data-l="On hand"><b>${r.stock}</b><div class="mut small">alert at ${r.threshold}</div></td><td data-l="Sold 30 days">${r.sold30}</td><td data-l="Days left">${r.daysLeft==null?'—':r.daysLeft}</td>
 <td data-l="Adjust"><form class="adj" data-f="adj" data-id="${r.id}"><input type="number" placeholder="+/-" aria-label="Units to add or remove" required><select aria-label="Reason"><option>Stock received</option><option>Stock count</option><option>Damaged</option><option>Returned</option><option>Other</option></select><button class="btn s sm">Save</button></form></td>
 <td><button class="lnk" data-a="ilog" data-id="${r.id}">History</button></td></tr>`).join('')}</tbody></table></div></div>`;
}
async function openLog(id){
 const [rows,p]=[await api('/api/admin/inventory/'+id+'/log'),prods.find(x=>x.id===id)];
 $('#dr').innerHTML=`<div class="top"><h3>Stock history${p?' · '+esc(p.name):''}</h3><button class="ib" data-a="close" aria-label="Close">${ic('x')}</button></div><div class="body">${rows.length?`<table class="at"><thead><tr><th>When</th><th>Change</th><th>After</th><th>Reason</th></tr></thead><tbody>${rows.map(r=>`<tr><td>${fmtDate(r.created_at)}</td><td><b style="color:${r.delta>0?'var(--teal2)':'var(--coral)'}">${r.delta>0?'+':''}${r.delta}</b></td><td>${r.stock_after}</td><td>${esc(r.reason)}<div class="mut small">${esc(r.who||'')}</div></td></tr>`).join('')}</tbody></table>`:'<p class="mut">No stock changes recorded yet.</p>'}</div>`;
 panel(true);
}

/* SEO */
async function vSeo(){
 const [s,chk]=await Promise.all([api('/api/admin/settings'),api('/api/admin/seo-check')]),o=s.seo;
 const avg=chk.length?Math.round(chk.reduce((a,x)=>a+x.score,0)/chk.length):0;
 const f=(id,l,v,h='',x='')=>`<div class="fld"><label for="${id}">${l}</label><input id="${id}" value="${esc(v||'')}" ${x}>${h?`<small class="mut">${h}</small>`:''}</div>`;
 return `<div class="ahead"><div><h1>SEO</h1><span class="mut">Search engines, social sharing and tracking tags</span></div><div class="btnrow0"><a class="btn o sm" href="/sitemap.xml" target="_blank" rel="noopener">${ic('globe')} sitemap.xml</a><a class="btn o sm" href="/robots.txt" target="_blank" rel="noopener">robots.txt</a></div></div>
 <div class="cardset"><form class="pan keys" data-f="seosave"><h3>Home page &amp; sharing</h3>
 ${f('shtitle','Home page title',o.homeTitle,'50–60 characters','maxlength="160"')}
 <div class="fld"><label for="shdesc">Home page description</label><textarea id="shdesc" rows="3" maxlength="320">${esc(o.homeDescription||'')}</textarea><small class="mut">70–160 characters. Shown under your link on Google.</small></div>
 ${f('shog','Social sharing image URL',o.ogImage,'1200 × 630 px. Shown when someone shares a link on Facebook, WhatsApp or X.')}
 <h3 style="margin-top:14px">Tracking &amp; verification</h3>
 ${f('sga','Google Analytics 4 measurement ID',o.gaId,'Looks like G-XXXXXXXXXX. Leave empty to use only the built-in analytics.')}
 ${f('spx','Meta (Facebook) Pixel ID',o.pixelId,'A number from Meta Events Manager.')}
 ${f('sgv','Google Search Console verification code',o.googleVerify,'Only the content="…" value of the HTML tag.')}
 ${f('sbv','Bing Webmaster verification code',o.bingVerify)}
 <button class="btn s">Save SEO settings</button></form>
 <div class="pan"><div class="row"><h3>Product SEO health</h3><span class="score ${avg>=80?'g':avg>=50?'m':'b'}">${avg}/100</span></div><p class="mut small" style="margin-top:0">Every product gets its own page, title, description, Google Product data and a place in the sitemap automatically. Fix these to rank higher:</p>
 <div class="seolist">${chk.sort((a,b)=>a.score-b.score).map(x=>`<div class="si"><span class="score ${x.score>=80?'g':x.score>=50?'m':'b'}">${x.score}</span><span><b>${esc(x.name)}</b>${x.issues.length?`<span class="mut small">${x.issues.map(esc).join(' · ')}</span>`:'<span class="small" style="color:var(--teal2)">All good</span>'}</span><button class="btn o sm" data-a="pedit2" data-id="${x.id}">Fix</button></div>`).join('')}</div></div></div>`;
}

/* analytics */
let adays=30;
async function vAnalytics(){
 const a=await api('/api/admin/analytics?days='+adays);
 const map=Object.fromEntries(a.daily.map(r=>[String(r.d).slice(0,10),r])),smap=Object.fromEntries(a.sales.map(r=>[String(r.d).slice(0,10),r]));
 const n=Math.min(adays,90),pts=[...Array(n)].map((_,i)=>{const d=new Date();d.setDate(d.getDate()-n+1+i);const k=d.toISOString().slice(0,10);return{d,v:+(map[k]?.visitors||0),r:+(smap[k]?.revenue||0)}});
 const mv=Math.max(1,...pts.map(p=>p.v)),mr=Math.max(1,...pts.map(p=>p.r));
 const W=700,H=180,x=i=>i/(n-1||1)*W,line=k=>pts.map((p,i)=>`${i?'L':'M'}${x(i).toFixed(1)},${(H-(k==='v'?p.v/mv:p.r/mr)*(H-10)).toFixed(1)}`).join('');
 const F=a.funnel,fs=[['Visitors',F.visitors],['Viewed a product',F.product],['Added to cart',F.cart],['Started checkout',F.checkout],['Ordered',F.orders]],fm=Math.max(1,F.visitors);
 const list=(t,rows,fmt)=>`<div class="pan"><h3>${t}</h3>${rows.length?rows.map(fmt).join(''):'<p class="mut small">No data yet.</p>'}</div>`;
 const lr=(a_,b_)=>`<div class="row small lrow"><span>${a_}</span><b>${b_}</b></div>`;
 return `<div class="ahead"><div><h1>Analytics</h1><span class="mut">Built in, cookie-free, no extra setup</span></div><div class="tabs">${[7,30,90,365].map(d=>`<button class="${adays===d?'on':''}" data-a="adays" data-d="${d}">${d===365?'12 months':d+' days'}</button>`).join('')}</div></div>
 <div class="kpis k6"><div><span>Visitors</span><b>${a.visitors}</b></div><div><span>Page views</span><b>${a.views}</b></div><div><span>Paid orders</span><b>${a.orders}</b></div><div><span>Revenue</span><b>${money(a.revenue)}</b></div><div><span>Conversion rate</span><b>${a.conversion.toFixed(1)}%</b></div><div><span>Average order</span><b>${money(a.aov)}</b></div></div>
 <div class="panels"><div class="pan"><div class="row"><h3>Visitors &amp; revenue</h3><span class="leg"><i class="v"></i>Visitors <i class="r"></i>Revenue</span></div>
 <svg class="chart" viewBox="0 0 ${W} ${H+20}" preserveAspectRatio="none" role="img" aria-label="Visitors and revenue by day"><path d="${line('v')}L${W},${H}L0,${H}Z" class="area"/><path d="${line('v')}" class="lv"/><path d="${line('r')}" class="lr"/><text x="0" y="${H+16}">${pts[0].d.toLocaleDateString('en-CA',{month:'short',day:'numeric'})}</text><text x="${W}" y="${H+16}" text-anchor="end">Today</text></svg></div>
 <div class="pan"><h3>Sales funnel</h3><div class="funnel">${fs.map(([l,v],i)=>`<div><span>${l}</span><div class="t"><i style="width:${Math.max(2,v/fm*100)}%"></i></div><b>${v}</b>${i?`<small>${fs[i-1][1]?Math.round(v/fs[i-1][1]*100):0}%</small>`:'<small></small>'}</div>`).join('')}</div></div></div>
 <div class="grid3">
 ${list('Top selling products',a.sold,r=>lr(`${esc(r.name)} <span class="mut">× ${r.qty}</span>`,money(r.revenue)))}
 ${list('Most viewed products',a.viewed,r=>lr(esc(r.name),r.n+' views'))}
 ${list('Top pages',a.pages,r=>lr(`<code class="k">${esc(r.path)}</code>`,r.n))}
 ${list('Where visitors come from',a.refs,r=>lr(esc(r.referrer),r.n))}
 ${list('Devices',a.devices,r=>lr(esc(r.device||'other'),r.n))}
 ${list('Sales by province / state',a.provinces,r=>lr(`${esc(r.province)}, ${esc(r.country)} <span class="mut">· ${r.orders} orders</span>`,money(r.revenue)))}
 ${list('What people search for',a.searches,r=>lr(esc(r.path),r.n))}
 ${list('Latest chatbot questions',a.chats,r=>lr(esc(r.question),`<span class="pill">${esc(r.source)}</span>`))}
 </div>`;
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
 <div class="note">These rates show at checkout. Buy labels in your courier account (Canada Post, Purolator, UPS, FedEx, Canpar…), then paste the tracking number into the order: the customer is emailed and can follow it on the tracking page.</div>
 <form id="sform" data-f="ssave"><div class="cardset"><div class="pan"><h3>Free shipping</h3><div class="f2"><div class="fld"><label for="fca">Canada, orders over (CAD)</label><input id="fca" type="number" min="0" step="1" value="${ship.freeCA}"></div><div class="fld"><label for="fus">United States, orders over (CAD)</label><input id="fus" type="number" min="0" step="1" value="${ship.freeUS}"></div></div><p class="mut small">Applies to methods ticked “Free”. Use 0 to turn free shipping off.</p></div>
 <div class="pan"><h3>Dispatch note</h3><div class="fld"><label for="hn">Shown on the help page</label><textarea id="hn" rows="3">${esc(ship.handlingNote||'')}</textarea></div></div></div>
 <div class="pan" style="margin-top:16px"><div class="row"><h3>Methods</h3><button type="button" class="btn o sm" data-a="madd">Add method</button></div>
 <div class="mrow mhead"><span>Name</span><span>Ships to</span><span>Delivery time</span><span>Rate</span><span>Carrier</span><span>Free</span><span>On</span><span></span></div>
 <div id="mlist">${ship.methods.map(mRow).join('')}</div></div></form>${await vCarriers()}`;
}
const mRow=(m,i)=>`<div class="mrow" data-i="${i}"><input class="m-name" value="${esc(m.name)}" aria-label="Name" required><select class="m-country" aria-label="Ships to"><option ${m.country==='CA'?'selected':''}>CA</option><option ${m.country==='US'?'selected':''}>US</option></select><input class="m-eta" value="${esc(m.eta)}" aria-label="Delivery time"><input class="m-price" type="number" step="0.01" min="0" value="${m.price}" aria-label="Rate"><select class="m-carrier" aria-label="Carrier">${CARRIERS.map(([k,v])=>`<option value="${k}" ${m.carrier===k?'selected':''}>${v}</option>`).join('')}</select><input type="checkbox" class="m-free" ${m.free?'checked':''} aria-label="Free eligible"><input type="checkbox" class="m-on" ${m.on?'checked':''} aria-label="Enabled"><button type="button" class="lnk" data-a="mdel" aria-label="Remove">${ic('x')}</button><input type="hidden" class="m-id" value="${esc(m.id||'')}"></div>`;
const readMethods=()=>[...document.querySelectorAll('#mlist .mrow')].map(r=>({id:r.querySelector('.m-id').value,name:r.querySelector('.m-name').value,country:r.querySelector('.m-country').value,eta:r.querySelector('.m-eta').value,price:+r.querySelector('.m-price').value,carrier:r.querySelector('.m-carrier').value,free:r.querySelector('.m-free').checked,on:r.querySelector('.m-on').checked}));

async function vCarriers(){
 const [s,k]=await Promise.all([api('/api/admin/settings'),api('/api/admin/carrier-keys')]);
 const on=Object.fromEntries((s.carriers||[]).map(c=>[c.id,c.on]));
 return `<div class="pan" style="margin-top:16px"><h3>${ic('truck')} Courier companies</h3><p class="mut small" style="margin-top:0">Tick the couriers you use. Their tracking links work on every order straight away. Save your API keys here so they are ready for live rates and label printing.</p>
 <form data-f="carsave" class="carl">${Object.entries(k).map(([id,c])=>`<label class="carc ${on[id]?'on':''}"><input type="checkbox" class="car-on" value="${id}" ${on[id]?'checked':''}><b>${esc(c.name)}</b>${c.fields.some(f=>f.set)?'<span class="stat on">'+ic('check')+'Keys saved</span>':'<span class="mut small">No keys</span>'}</label>`).join('')}<button class="btn s sm">Save couriers</button></form>
 <form data-f="ckeysave" class="keys" style="margin-top:16px"><div class="cardset">${Object.entries(k).map(([id,c])=>`<details class="acc2" ${on[id]&&!c.fields.some(f=>f.set)?'open':''}><summary><b>${esc(c.name)} API keys</b>${c.fields.some(f=>f.set)?'<span class="stat on">Saved</span>':''}</summary>${c.fields.map(f=>`<div class="fld"><label for="ck_${id}_${f.k}">${esc(f.label)}</label><input id="ck_${id}_${f.k}" data-car="${id}" data-k="${f.k}" ${f.secret?'type="password" autocomplete="new-password"':'autocomplete="off"'} value="${f.secret?'':esc(f.value)}" placeholder="${f.secret&&f.set?'Saved: '+esc(f.masked)+' (leave blank to keep)':''}"></div>`).join('')}</details>`).join('')}</div>
 <button class="btn s" style="margin-top:12px">Save courier keys</button></form></div>`;
}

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
 <div class="int"><span><b>Order emails</b></span>${st(i.email,i.email?'Connected':'Not connected')}</div>
 <div class="int"><span><b>Interac e-Transfer</b><div class="mut small">No keys needed</div></span>${st(p.etransfer,p.etransfer?'On':'Off')}</div>
 <div class="int"><span><b>Cash on delivery</b><div class="mut small">No keys needed</div></span>${st(p.cod,p.cod?'On':'Off')}</div>
 <div class="int"><span><b>AI chat (Claude)</b></span>${st(i.ai,i.ai?'Connected':'Optional')}</div></div>
 <form class="pan" data-f="paysave"><h3>Payment methods at checkout</h3>
 <label class="chk"><input type="checkbox" id="pcard" ${p.card?'checked':''}> Card, Apple Pay &amp; Google Pay (Stripe)</label>
 <label class="chk"><input type="checkbox" id="ppp" ${p.paypal?'checked':''}> PayPal</label>
 <label class="chk"><input type="checkbox" id="pet" ${p.etransfer?'checked':''}> Interac e-Transfer</label>
 <label class="chk"><input type="checkbox" id="pcod" ${p.cod?'checked':''}> Cash on delivery</label>
 <div class="fld" style="margin-top:10px"><label for="petm">e-Transfer email</label><input id="petm" type="email" value="${esc(p.etransferEmail)}" placeholder="payments@tailtrail.co"></div>
 <div class="fld"><label for="petn">e-Transfer instructions</label><textarea id="petn" rows="3">${esc(p.etransferNote)}</textarea></div>
 <div class="codbox"><h4>Cash on delivery</h4><div class="f2"><div class="fld"><label for="pcodf">COD fee (CAD, 0 for none)</label><input id="pcodf" type="number" min="0" max="100" step="0.01" value="${+p.codFee||0}"></div><label class="chk" style="align-self:end;margin-bottom:12px"><input type="checkbox" id="pcodus" ${p.codUS?'checked':''}> Also offer to US orders</label></div>
 <div class="fld"><label for="pcodn">Note shown to the customer</label><textarea id="pcodn" rows="2">${esc(p.codNote||'')}</textarea></div><p class="mut small">Make sure your courier offers cash or card collection on delivery (COD) before turning this on.</p></div>
 <p class="mut small">A method shows at checkout only when it is ticked here and connected. e-Transfer and cash on delivery need no keys.</p><button class="btn s">Save payment settings</button></form></div>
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
 <div><h4>AI chat assistant (optional)</h4>${key('anthropicKey','Claude API key','From console.anthropic.com → API keys. Starts with sk-ant-. Lets the chat assistant answer any product question in natural language.',true,'sk-ant-…')}</div>
 </div>
 <div class="row" style="gap:10px;justify-content:flex-start;margin-top:8px"><button class="btn s">Save keys</button>${i.email?'<button type="button" class="btn" data-a="testmail">Send a test email</button>':''}</div></form>`;
}

/* site settings */
let cats=[];
const ICONS=['food','treats','toys','beds','scratch','walk','apparel','litter','groom','health','training','bowls','travel','crates','paw','dog','cat','heart','star','leaf','box','tag','bolt','shield','gift'];
async function vSettings(){
 const S=await api('/api/admin/settings'),s=S.store,inv=S.inventory,ch=S.chat;cats=S.categories.map(c=>({...c}));
 const f=(id,l,v,t='text',x='')=>`<div class="fld"><label for="${id}">${l}</label><input id="${id}" type="${t}" value="${esc(v??'')}" ${x}></div>`;
 return `<div class="ahead"><div><h1>Site settings</h1><span class="mut">Contact details, footer, categories, chatbot and stock rules</span></div></div>
 <div class="cardset"><form class="pan" data-f="storesave"><h3>Store &amp; contact</h3>
 <div class="f2">${f('sn','Store name',s.name)}${f('sp','Phone',s.phone,'tel')}</div>
 ${f('stag','Footer tagline',s.tagline)}
 <div class="f2">${f('se','Main store email',s.email,'email')}${f('sie','Info email',s.infoEmail,'email','placeholder="info@tailtrail.co"')}</div>
 <div class="f2">${f('sse','Sales email',s.salesEmail,'email','placeholder="sales@tailtrail.co"')}${f('ssu','Support email',s.supportEmail,'email','placeholder="support@tailtrail.co"')}</div>
 <div class="f2">${f('swa','WhatsApp number (with country code)',s.whatsapp,'tel','placeholder="+1 416 555 0100"')}${f('shr','Opening hours',s.hours)}</div>
 ${f('sa','Business address',s.address)}${f('sann','Announcement bar (leave empty to hide)',s.announcement)}
 <h4>Social links (https://…)</h4><div class="f2">${f('sig','Instagram',s.instagram,'url')}${f('sfb','Facebook',s.facebook,'url')}</div><div class="f3">${f('stt','TikTok',s.tiktok,'url')}${f('syt','YouTube',s.youtube,'url')}${f('sxx','X (Twitter)',s.x,'url')}</div>
 <h4>Trademark</h4><div class="f3">${f('stm','Registration number',s.trademark)}${f('sap','Application number',s.application)}${f('srg','Registration date',s.registered)}</div>
 <button class="btn s">Save store settings</button></form>
 <div style="display:grid;gap:16px;align-content:start">
 <form class="pan" data-f="chatsave"><h3>${ic('chat')} Chatbot &amp; WhatsApp</h3>
 <label class="chk"><input type="checkbox" id="chon" ${ch.on?'checked':''}> Show the chat assistant on the store</label>
 <label class="chk"><input type="checkbox" id="chai" ${ch.ai?'checked':''}> Use Claude AI for smarter answers ${S.integrations.ai?'<span class="stat on">Key saved</span>':'<span class="stat">Add key in Payments → API keys</span>'}</label>
 <label class="chk"><input type="checkbox" id="chwa" ${ch.whatsappButton?'checked':''}> Show the WhatsApp button (uses the WhatsApp number)</label>
 <div class="f2">${f('chn','Assistant name',ch.botName)}<span></span></div>
 <div class="fld"><label for="chg">Greeting</label><textarea id="chg" rows="2">${esc(ch.greeting)}</textarea></div>
 <p class="mut small">Without an AI key the assistant still answers shipping, returns, payment, tax and order-tracking questions and finds products from your catalogue.</p>
 <button class="btn s">Save chat settings</button></form>
 <form class="pan" data-f="invsave"><h3>${ic('layers')} Inventory rules</h3>
 ${f('ilow','Default low-stock alert level',inv.lowDefault,'number','min="0"')}
 <label class="chk"><input type="checkbox" id="ibadge" ${inv.showLowBadge?'checked':''}> Show “Only X left” on low-stock products</label>
 <label class="chk"><input type="checkbox" id="ihide" ${inv.hideOutOfStock?'checked':''}> Hide out-of-stock products from the store</label>
 <button class="btn s">Save inventory rules</button></form></div></div>
 <form class="pan" data-f="catsave" style="margin-top:16px"><div class="row"><h3>Categories</h3><button type="button" class="btn o sm" data-a="catadd">Add category</button></div><p class="mut small" style="margin-top:0">Shown in the menu, the home-page sidebar and category pages. Turn one off to hide it.</p>
 <div id="catl">${catRows()}</div><button class="btn s">Save categories</button></form>`;
}
const catRows=()=>cats.map((c,i)=>`<div class="crow2" data-i="${i}"><span class="cicon">${ic(c.icon)}</span><select class="c-icon" aria-label="Icon">${ICONS.map(k=>`<option ${c.icon===k?'selected':''}>${k}</option>`).join('')}</select><input class="c-name" value="${esc(c.name)}" aria-label="Name" required><input class="c-k" value="${esc(c.k)}" aria-label="Key" ${c.k?'readonly':''} placeholder="url-key"><input class="c-blurb" value="${esc(c.blurb||'')}" aria-label="Short description" placeholder="Short description for the category page"><label class="chk"><input type="checkbox" class="c-on" ${c.on?'checked':''}> On</label><button type="button" class="lnk" data-a="catup" data-i="${i}" aria-label="Move up">↑</button></div>`).join('');
const readCats=()=>[...document.querySelectorAll('#catl .crow2')].map(r=>({k:r.querySelector('.c-k').value.trim(),name:r.querySelector('.c-name').value.trim(),icon:r.querySelector('.c-icon').value,blurb:r.querySelector('.c-blurb').value.trim(),on:r.querySelector('.c-on').checked}));

async function vAccount(){
 const a=await api('/api/admin/admins');
 return `<div class="ahead"><h1>Account</h1></div><div class="cardset">
 <form class="pan" data-f="pw"><h3>Change your password</h3><div class="fld"><label for="pw1">Current password</label><input id="pw1" type="password" autocomplete="current-password" required></div><div class="fld"><label for="pw2">New password (10+ characters)</label><input id="pw2" type="password" autocomplete="new-password" minlength="10" required></div><button class="btn s">Update password</button></form>
 <div class="pan"><h3>Admin users</h3>${a.map(x=>`<div class="row small" style="padding:6px 0"><span><b>${esc(x.email)}</b> ${esc(x.name)}</span><span class="mut">${x.last_login_at?'Last in '+day(x.last_login_at):'Never signed in'}</span></div>`).join('')}
 <form data-f="addadmin" style="margin-top:14px;display:grid;gap:8px"><input id="nae" type="email" placeholder="Email" required aria-label="New admin email"><input id="nap" type="password" placeholder="Password (10+ characters)" minlength="10" required aria-label="New admin password" autocomplete="new-password"><button class="btn o sm">Add admin</button></form></div></div>`;
}

/* router */
const VIEWS={dashboard:vDashboard,analytics:vAnalytics,inventory:vInventory,seo:vSeo,orders:vOrders,products:vProducts,customers:vCustomers,discounts:vDiscounts,shipping:vShipping,payments:vPayments,settings:vSettings,account:vAccount};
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
 else if(a==='ptab'){document.querySelectorAll('.ptabs2 button').forEach(x=>x.classList.toggle('on',x===b));document.querySelectorAll('#pform>section').forEach(x=>x.hidden=x.dataset.t!==b.dataset.k)}
 else if(a==='gdel'){pimgs.splice(+b.dataset.i,1);gallery()}
 else if(a==='ilog')await openLog(+b.dataset.id);
 else if(a==='invf'){invf=b.dataset.k;refresh()}
 else if(a==='adays'){adays=+b.dataset.d;refresh()}
 else if(a==='pedit2'){if(!prods.length)prods=await api('/api/admin/products');openProduct(+b.dataset.id);$('[data-a=ptab][data-k=s]')?.click()}
 else if(a==='catadd'){cats=readCats();cats.push({k:'',name:'',icon:'paw',on:true,blurb:''});$('#catl').innerHTML=catRows()}
 else if(a==='catup'){cats=readCats();const i=+b.dataset.i;if(i>0){[cats[i-1],cats[i]]=[cats[i],cats[i-1]];$('#catl').innerHTML=catRows()}}
 else if(a==='bulk'){const act=$('#bact').value,ids=[...sel];if(!ids.length)return toast('Select products first');
  if(act==='delete'&&!b.dataset.sure){b.dataset.sure=1;b.textContent='Click again to delete '+ids.length;return}
  const value=act==='category'?$('#bcat').value:act==='tag'?$('#btag').value:act==='price'?$('#bpct').value:'';
  const r=await api('/api/admin/products/bulk',{method:'POST',body:{ids,action:act,value}});sel.clear();toast(`Updated ${r.count} product${r.count===1?'':'s'}`);refresh()}
 }catch(err){toast(err.message)}
});
document.addEventListener('change',async e=>{
 const t=e.target,c=t.dataset.c;if(!c)return;
 try{
 if(c==='pstock'){await api('/api/admin/products/'+t.dataset.id,{method:'PATCH',body:{stock:+t.value,reason:'Edited in product list'}});toast('Stock updated')}
 else if(c==='psel'){t.checked?sel.add(+t.dataset.id):sel.delete(+t.dataset.id);$('#bulk').classList.toggle('on',sel.size>0);$('#bn').textContent=sel.size+' selected'}
 else if(c==='pall'){document.querySelectorAll('[data-c=psel]').forEach(x=>{x.checked=t.checked;t.checked?sel.add(+x.dataset.id):sel.delete(+x.dataset.id)});$('#bulk').classList.toggle('on',sel.size>0);$('#bn').textContent=sel.size+' selected'}
 else if(c==='gupload'){for(const file of [...t.files].slice(0,8-pimgs.length)){const fd=new FormData();fd.append('image',file);toast('Uploading…');const r=await fetch('/api/admin/upload',{method:'POST',body:fd,credentials:'same-origin'});const d=await r.json();if(!r.ok)throw new Error(d.error||'Upload failed');pimgs.push(d.url);gallery()}t.value='';toast('Photos added. Save the product to keep them.')}
 else if(c==='pactive'){await api('/api/admin/products/'+t.dataset.id,{method:'PATCH',body:{active:t.checked}});toast(t.checked?'Now visible in the store':'Hidden from the store')}
 else if(c==='dact'){await api('/api/admin/discounts/'+t.dataset.id,{method:'PATCH',body:{active:t.checked}});toast('Saved')}
 else if(c==='upload'&&t.files[0]){const fd=new FormData();fd.append('image',t.files[0]);toast('Uploading…');
  const r=await fetch('/api/admin/upload',{method:'POST',body:fd,credentials:'same-origin'});const d=await r.json();if(!r.ok)throw new Error(d.error||'Upload failed');
  $('#pimg').value=d.url;$('#pimgp').innerHTML=`<img src="${esc(d.url)}" alt="">`;seoPrev();toast('Photo uploaded. Save the product to keep it.')}
 }catch(err){toast(err.message)}
});
document.addEventListener('input',e=>{const t=e.target;
 if(t.closest('#pform'))seoPrev();
 if(t.id==='pqs'){clearTimeout(t._t);t._t=setTimeout(async()=>{pq=t.value;$('#main').innerHTML=await vProducts();const n=$('#pqs');n.focus();n.setSelectionRange(n.value.length,n.value.length)},250)}
 if(t.id==='bact'){$('#bcat').hidden=t.value!=='category';$('#btag').hidden=t.value!=='tag';$('#bpct').hidden=t.value!=='price'}
});
document.addEventListener('submit',async e=>{
 const f=e.target.dataset.f;if(!f)return;e.preventDefault();const v=id=>(document.getElementById(id)?.value||'').trim(),ck=id=>!!document.getElementById(id)?.checked;
 const btn=e.target.querySelector('button:not([type=button])')||document.querySelector(`[form="${e.target.id}"]`);if(btn)btn.disabled=true;
 try{
 if(f==='login'){try{me=await api('/api/admin/login',{method:'POST',body:{email:v('le'),password:v('lp')}});try{setCats((await api('/api/admin/settings')).categories)}catch(e){}go()}catch(err){root.innerHTML=loginView(err.message)}}
 else if(f==='ofilter'){of.q=v('oq');of.status=v('os');of.page=1;refresh()}
 else if(f==='osave'){const r=await api('/api/admin/orders/'+encodeURIComponent(e.target.dataset.no),{method:'PATCH',body:{status:v('ost'),carrier:v('ocar'),tracking_number:v('otr'),notes:document.getElementById('onotes').value,notify:ck('onot')}});
  toast(`Saved · ${r.status}${r.emailed?' · customer emailed':''}`);panel(false);refresh()}
 else if(f==='psave'){const id=+e.target.dataset.id;
  if(!v('pn')){document.querySelector('[data-a=ptab][data-k=g]').click();$('#pn').focus();throw new Error('Enter a product name')}
  const sizes=v('psz').split('\n').map(l=>l.split(':').map(x=>x.trim())).filter(x=>x[0]&&x[1]&&!isNaN(+x[1])).map(x=>[x[0],+x[1]]);
  const body={name:v('pn'),category:v('pcat'),pet:v('ppet'),tag:v('ptag'),price:+v('pprice')||0,compare_at:+v('pcmp')||0,stock:+v('pst')||0,sizes,description:document.getElementById('pdesc').value,features:document.getElementById('pfeat').value.split('\n'),image_url:v('pimg'),images:pimgs,art:v('part'),color1:v('pc1'),color2:v('pc2'),sort_order:+v('psort')||0,active:ck('pact'),
   brand:v('pbrand'),sku:v('psku'),barcode:v('pbar'),low_stock:v('plow'),cost:+v('pcost')||0,weight_g:v('pw'),slug:v('pslug'),meta_title:v('pmt'),meta_description:v('pmd'),keywords:v('pkw'),image_alt:v('palt')};
  await api('/api/admin/products'+(id?'/'+id:''),{method:id?'PUT':'POST',body});toast('Product saved');panel(false);refresh()}
 else if(f==='dadd'){await api('/api/admin/discounts',{method:'POST',body:{code:v('dcode'),percent:+v('dpct')}});toast('Code added');refresh()}
 else if(f==='ssave'){await api('/api/admin/settings/shipping',{method:'PUT',body:{freeCA:+v('fca'),freeUS:+v('fus'),handlingNote:v('hn'),methods:readMethods()}});toast('Shipping saved');refresh()}
 else if(f==='keysave'){const body={};for(const el of e.target.querySelectorAll('[id^="k_"]:not([disabled])'))body[el.id.slice(2)]=el.value.trim();
  await api('/api/admin/keys',{method:'PUT',body});toast('Keys saved');refresh()}
 else if(f==='paysave'){await api('/api/admin/settings/payments',{method:'PUT',body:{card:ck('pcard'),paypal:ck('ppp'),etransfer:ck('pet'),etransferEmail:v('petm'),etransferNote:v('petn'),cod:ck('pcod'),codFee:+v('pcodf')||0,codUS:ck('pcodus'),codNote:v('pcodn')}});toast('Payment settings saved');refresh()}
 else if(f==='storesave'){await api('/api/admin/settings/store',{method:'PUT',body:{name:v('sn'),email:v('se'),phone:v('sp'),address:v('sa'),announcement:v('sann'),trademark:v('stm'),application:v('sap'),registered:v('srg'),tagline:v('stag'),infoEmail:v('sie'),salesEmail:v('sse'),supportEmail:v('ssu'),whatsapp:v('swa'),hours:v('shr'),instagram:v('sig'),facebook:v('sfb'),tiktok:v('stt'),youtube:v('syt'),x:v('sxx')}});toast('Settings saved')}
 else if(f==='chatsave'){await api('/api/admin/settings/chat',{method:'PUT',body:{on:ck('chon'),ai:ck('chai'),whatsappButton:ck('chwa'),botName:v('chn'),greeting:v('chg')}});toast('Chat settings saved')}
 else if(f==='invsave'){await api('/api/admin/settings/inventory',{method:'PUT',body:{lowDefault:+v('ilow')||0,showLowBadge:ck('ibadge'),hideOutOfStock:ck('ihide')}});toast('Inventory rules saved')}
 else if(f==='catsave'){await api('/api/admin/settings/categories',{method:'PUT',body:{list:readCats()}});toast('Categories saved');refresh()}
 else if(f==='seosave'){await api('/api/admin/settings/seo',{method:'PUT',body:{homeTitle:v('shtitle'),homeDescription:v('shdesc'),ogImage:v('shog'),gaId:v('sga'),pixelId:v('spx'),googleVerify:v('sgv'),bingVerify:v('sbv')}});toast('SEO settings saved')}
 else if(f==='carsave'){await api('/api/admin/settings/carriers',{method:'PUT',body:{list:[...e.target.querySelectorAll('.car-on')].map(x=>({id:x.value,on:x.checked}))}});toast('Couriers saved');refresh()}
 else if(f==='ckeysave'){const body={};for(const el of e.target.querySelectorAll('[data-car]')){(body[el.dataset.car]??={})[el.dataset.k]=el.value.trim()}await api('/api/admin/carrier-keys',{method:'PUT',body});toast('Courier keys saved');refresh()}
 else if(f==='adj'){const i=e.target.querySelector('input'),r=await api('/api/admin/inventory/'+e.target.dataset.id+'/adjust',{method:'POST',body:{delta:+i.value,reason:e.target.querySelector('select').value}});toast('Stock now '+r.stock);refresh()}
 else if(f==='pw'){await api('/api/admin/password',{method:'POST',body:{current:v('pw1'),next:v('pw2')}});e.target.reset();toast('Password updated')}
 else if(f==='addadmin'){await api('/api/admin/admins',{method:'POST',body:{email:v('nae'),password:v('nap')}});toast('Admin added');refresh()}
 }catch(err){toast(err.message)}finally{if(btn&&btn.isConnected)btn.disabled=false}
});
document.addEventListener('keydown',e=>{if(e.key==='Escape')panel(false)});
addEventListener('hashchange',go);
(async()=>{try{me=await api('/api/admin/me');try{setCats((await api('/api/admin/settings')).categories)}catch(e){}}catch(e){me=null}go()})();
}
