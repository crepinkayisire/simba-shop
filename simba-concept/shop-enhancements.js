(()=>{
  const addressKey='simba-delivery-address',favoriteKey='simba-concept-favorites',fulfillmentKey='simba-fulfillment-mode';
  const catalog=window.SIMBA_CATALOG||{categories:[]};
  const products=catalog.categories.flatMap(category=>category.subcategories.flatMap(sub=>sub.products.map(product=>({...product,categoryLabel:category.label,subTitle:sub.title,subId:sub.sub_id}))));
  const featured=window.SIMBA_FEATURED||[];
  const read=(key,fallback)=>{try{return JSON.parse(localStorage.getItem(key)||'null')??fallback}catch{return fallback}};
  const escapeHtml=value=>String(value).replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
  const form=document.querySelector('#searchForm'),input=document.querySelector('#searchInput');

  // A saved delivery location is shared by the storefront and the checkout preview.
  const header=document.querySelector('.head-main');
  const trigger=document.querySelector('#deliveryTrigger'),pickup=document.querySelector('#pickupTrigger');
  if(header&&form&&trigger&&pickup){
    trigger.setAttribute('aria-haspopup','dialog');trigger.setAttribute('aria-controls','deliveryDialog');
    const backdrop=document.createElement('div');backdrop.className='address-backdrop';backdrop.id='addressBackdrop';backdrop.hidden=true;
    backdrop.innerHTML=`<section class="address-dialog" id="deliveryDialog" role="dialog" aria-modal="true" aria-labelledby="addressTitle"><button class="address-close" type="button" aria-label="Close location selector">×</button><span class="address-icon" aria-hidden="true">⌖</span><h2 id="addressTitle">Where should we deliver?</h2><p>Set your location for this shopping preview. Delivery availability is confirmed by Simba when you place a real order.</p><form id="addressForm"><label>City<input name="city" autocomplete="address-level2" value="Kigali" required></label><label>Area or neighbourhood<input name="area" autocomplete="address-level3" placeholder="e.g. Kimihurura"></label><label>Street address or landmark<input name="street" autocomplete="street-address" placeholder="House, street or landmark"></label><button class="address-save" type="submit">Save location</button></form><div class="address-preview">Your selection is saved in this browser and prefilled at checkout.</div></section>`;
    document.body.append(backdrop);
    const addressForm=backdrop.querySelector('#addressForm');
    const saved=read(addressKey,{city:'Kigali',area:'',street:''});
    const label=()=>{const value=read(addressKey,{city:'Kigali'});const place=[value.area,value.city].filter(Boolean).join(', ')||'not set';trigger.setAttribute('aria-label',`Deliver to ${place}. Change location`);trigger.title=`Deliver to ${place}`};
    label();
    const setMode=mode=>{localStorage.setItem(fulfillmentKey,JSON.stringify(mode));trigger.classList.toggle('is-active',mode==='delivery');pickup.classList.toggle('is-active',mode==='pickup');trigger.setAttribute('aria-pressed',String(mode==='delivery'));pickup.setAttribute('aria-pressed',String(mode==='pickup'));const checkout=document.querySelector('#checkoutForm');if(checkout?.elements.method){checkout.querySelector(`input[name="method"][value="${mode}"]`).checked=true;checkout.querySelector(`input[name="method"][value="${mode}"]`).dispatchEvent(new Event('change',{bubbles:true}))}};
    setMode(read(fulfillmentKey,'delivery')==='pickup'?'pickup':'delivery');
    const close=()=>{backdrop.hidden=true;document.body.classList.remove('address-open');trigger.focus()};
    const open=()=>{const value=read(addressKey,{city:'Kigali',area:'',street:''});addressForm.elements.city.value=value.city||'Kigali';addressForm.elements.area.value=value.area||'';addressForm.elements.street.value=value.street||'';backdrop.hidden=false;document.body.classList.add('address-open');addressForm.elements.city.focus()};
    trigger.addEventListener('click',()=>{setMode('delivery');open()});pickup.addEventListener('click',()=>setMode('pickup'));backdrop.querySelector('.address-close').addEventListener('click',close);
    backdrop.addEventListener('click',event=>{if(event.target===backdrop)close()});
    document.addEventListener('keydown',event=>{if(event.key==='Escape'&&!backdrop.hidden)close()});
    addressForm.addEventListener('submit',event=>{event.preventDefault();const value={city:addressForm.elements.city.value.trim(),area:addressForm.elements.area.value.trim(),street:addressForm.elements.street.value.trim()};localStorage.setItem(addressKey,JSON.stringify(value));label();prefillCheckout(value);close()});
    function prefillCheckout(value){const checkout=document.querySelector('#checkoutForm');if(!checkout)return;if(checkout.elements.city)checkout.elements.city.value=value.city||'';if(checkout.elements.area)checkout.elements.area.value=value.area||'';if(checkout.elements.address)checkout.elements.address.value=value.street||''}
    prefillCheckout(saved);
  }

  // Fast catalog suggestions are available from every page, including the home page.
  if(form&&input){
    const suggestions=document.createElement('div');suggestions.className='search-suggestions';suggestions.id='searchSuggestions';suggestions.hidden=true;form.append(suggestions);
    input.setAttribute('autocomplete','off');input.setAttribute('aria-controls','searchSuggestions');input.setAttribute('aria-expanded','false');
    let active=-1;
    const close=()=>{suggestions.hidden=true;input.setAttribute('aria-expanded','false');active=-1};
    const open=()=>{suggestions.hidden=false;input.setAttribute('aria-expanded','true')};
    const render=()=>{
      const q=input.value.trim().toLowerCase();active=-1;
      if(!q){close();return}
      const categories=catalog.categories.filter(category=>category.label.toLowerCase().includes(q)).slice(0,3);
      const matches=products.filter(product=>product.name.toLowerCase().includes(q)||product.subTitle.toLowerCase().includes(q)).slice(0,5);
      const extra=featured.filter(product=>product.name.toLowerCase().includes(q)&&!matches.some(match=>match.name.toLowerCase()===product.name.toLowerCase())).slice(0,2);
      suggestions.innerHTML=`${categories.length?'<div class="suggest-head">Categories</div>':''}${categories.map(category=>`<a href="${escapeHtml(category.page)}"><span class="suggest-icon">▦</span><span>${escapeHtml(category.label)}</span></a>`).join('')}${matches.length||extra.length?'<div class="suggest-head">Products</div>':''}${matches.map(product=>`<a href="product.html?id=${product.id}"><img src="assets/${escapeHtml(product.image)}" alt=""><span>${escapeHtml(product.name)}</span></a>`).join('')}${extra.map(product=>`<a href="product.html?featured=${encodeURIComponent(product.name)}"><span class="suggest-icon">⌕</span><span>${escapeHtml(product.name)}</span></a>`).join('')}<a class="suggest-all" href="search.html?q=${encodeURIComponent(input.value.trim())}"><span class="suggest-icon">⌕</span><span>See all results for “${escapeHtml(input.value.trim())}”</span></a>`;
      open();
    };
    input.addEventListener('input',render);input.addEventListener('focus',render);
    input.addEventListener('keydown',event=>{if(suggestions.hidden)return;const links=[...suggestions.querySelectorAll('a')];if(event.key==='ArrowDown'||event.key==='ArrowUp'){event.preventDefault();active=(active+(event.key==='ArrowDown'?1:-1)+links.length)%links.length;links.forEach((link,index)=>link.dataset.active=String(index===active))}else if(event.key==='Enter'&&active>=0){event.preventDefault();location.href=links[active].href}else if(event.key==='Escape'){event.preventDefault();close()}});
    document.addEventListener('pointerdown',event=>{if(!form.contains(event.target))close()});
    document.addEventListener('submit',event=>{if(event.target!==form)return;event.preventDefault();event.stopImmediatePropagation();location.href=`search.html?q=${encodeURIComponent(input.value.trim())}`},true);
  }

  const filterButton=document.querySelector('#searchFilter');
  if(form&&filterButton){
    const panel=document.createElement('div');panel.className='search-filter-panel';panel.id='searchFilterPanel';panel.hidden=true;
    panel.innerHTML=`<strong>Browse categories</strong>${catalog.categories.map(category=>`<a href="${escapeHtml(category.page)}">${escapeHtml(category.label)}</a>`).join('')}`;
    form.append(panel);
    const close=()=>{panel.hidden=true;filterButton.setAttribute('aria-expanded','false')};
    filterButton.addEventListener('click',()=>{const open=panel.hidden;document.querySelector('#searchSuggestions')?.setAttribute('hidden','');panel.hidden=!open;filterButton.setAttribute('aria-expanded',String(open))});
    document.addEventListener('pointerdown',event=>{if(!form.contains(event.target))close()});
    document.addEventListener('keydown',event=>{if(event.key==='Escape'&&!panel.hidden){close();filterButton.focus()}});
  }

  const allCategories=document.querySelector('.navrow .all'),mainNav=document.querySelector('#nav');
  if(allCategories&&mainNav){
    const panel=document.createElement('div');panel.className='nav-categories-panel';panel.id='navCategoriesPanel';panel.hidden=true;
    panel.innerHTML=`<strong>Shop by category</strong>${catalog.categories.map(category=>`<a href="${escapeHtml(category.page)}">${escapeHtml(category.label)}</a>`).join('')}`;
    mainNav.append(panel);allCategories.setAttribute('aria-controls',panel.id);allCategories.setAttribute('aria-expanded','false');
    const close=()=>{panel.hidden=true;allCategories.setAttribute('aria-expanded','false')};
    allCategories.addEventListener('click',event=>{event.preventDefault();const open=panel.hidden;panel.hidden=!open;allCategories.setAttribute('aria-expanded',String(open))});
    document.addEventListener('pointerdown',event=>{if(!mainNav.contains(event.target))close()});
    document.addEventListener('keydown',event=>{if(event.key==='Escape'&&!panel.hidden){close();allCategories.focus()}});
  }

  // Favorite hearts work on home, gallery, search, and collection product cards.
  const syncHearts=()=>{
    const saved=read(favoriteKey,[]);
    document.querySelectorAll('.gallery-card,.product-card').forEach(card=>{
      const control=card.querySelector('.cart-control');if(!control||card.querySelector('.shop-save,.favorite-toggle'))return;
      const key=control.dataset.id||`home:${control.dataset.product}`;
      const title=card.querySelector('.gallery-name,.product-info p')?.textContent.trim()||'product';
      const button=document.createElement('button');button.type='button';button.className='shop-save';button.dataset.favoriteKey=key;button.setAttribute('aria-label',`Save ${title}`);button.setAttribute('aria-pressed',String(saved.includes(key)));button.textContent='♥';card.append(button);
    });
  };
  document.querySelectorAll('.product-card').forEach(card=>{
    const name=card.querySelector('.product-info p')?.textContent.trim();
    const item=featured.find(product=>product.name===name),stage=card.querySelector('.product-stage'),photo=stage?.querySelector('.product-photo');
    if(!item||!photo)return;
    const link=document.createElement('a');link.className='product-photo-link';link.href=`product.html?featured=${encodeURIComponent(name)}`;link.setAttribute('aria-label',`View ${name}`);
    const image=document.createElement('img');image.src=`assets/${item.image}`;image.alt=name;image.loading='lazy';link.append(image);photo.replaceWith(link);
  });
  syncHearts();
  document.addEventListener('click',event=>{const button=event.target.closest('.shop-save');if(!button)return;const key=button.dataset.favoriteKey;const saved=read(favoriteKey,[]);const next=saved.includes(key)?saved.filter(item=>item!==key):[...saved,key];localStorage.setItem(favoriteKey,JSON.stringify(next));button.setAttribute('aria-pressed',String(next.includes(key)));button.setAttribute('aria-label',`${next.includes(key)?'Remove':'Save'} ${button.closest('.gallery-card,.product-card').querySelector('.gallery-name,.product-info p')?.textContent.trim()||'product'} from favorites`)},true);
  for(const selector of ['#productGrid','#searchGrid','#collectionGrid','#favoritesGrid']){const target=document.querySelector(selector);if(target)new MutationObserver(syncHearts).observe(target,{childList:true})}

  // Search results update while typing, without needing the Search button.
  const results=document.querySelector('#resultsSearch'),resultsInput=document.querySelector('#resultsQuery');
  if(results&&resultsInput){let timer;resultsInput.addEventListener('input',()=>{clearTimeout(timer);timer=setTimeout(()=>results.dispatchEvent(new Event('submit',{bubbles:true,cancelable:true})),170)})}

  // The featured items can open a full product page and use the same cart keys as their home cards.
  const featuredName=new URLSearchParams(location.search).get('featured');
  if(document.body.dataset.page==='product'&&featuredName){
    const item=featured.find(product=>product.name===featuredName);
    if(item){
      const key=`home:${item.name}`;
      document.title=`${item.name} | Simba Supermarket`;
      document.querySelector('#breadcrumbs').innerHTML=`<a href="index.html">Home</a><span class="sep">›</span><a href="${item.sprite==='promo'?'promotions.html':'new-arrivals.html'}">Featured products</a><span class="sep">›</span><strong>${escapeHtml(item.name)}</strong>`;
      const category=document.querySelector('#productCategory');category.textContent=item.sprite==='promo'?'Promotion':'Featured product';category.href=item.sprite==='promo'?'promotions.html':'new-arrivals.html';
      document.querySelector('#productTitle').textContent=item.name;
      const image=document.querySelector('#productImage');image.src=`assets/${item.image}`;image.alt=item.name;
      const thumb=document.querySelector('#productThumb');thumb.src=image.src;thumb.alt=`Thumbnail of ${item.name}`;thumb.hidden=false;
      document.querySelector('#productMeta').innerHTML=`<span>Selected from Simba’s featured collection</span>`;
      document.querySelector('#productPrice').textContent=`RWF ${Number(item.price).toLocaleString('en-US')}`;
      let quantity=1;
      const output=document.querySelector('#qtyOutput');
      const freshButton=(selector)=>{const old=document.querySelector(selector),button=old.cloneNode(true);old.replaceWith(button);return button};
      freshButton('#qtyMinus').addEventListener('click',()=>{quantity=Math.max(1,quantity-1);output.textContent=quantity});
      freshButton('#qtyPlus').addEventListener('click',()=>{quantity++;output.textContent=quantity});
      freshButton('#detailAdd').addEventListener('click',()=>{const cart=read('simba-concept-cart',{});cart[key]=Number(cart[key]||0)+quantity;localStorage.setItem('simba-concept-cart',JSON.stringify(cart));document.querySelectorAll('.count').forEach(el=>el.textContent=Object.values(cart).reduce((sum,value)=>sum+Number(value||0),0));const toast=document.querySelector('#toast');toast.textContent=`${quantity} added to cart`;toast.classList.add('show');setTimeout(()=>toast.classList.remove('show'),2200)});
      const favorite=freshButton('#detailFavorite');const sync=()=>{const saved=read(favoriteKey,[]).includes(key);favorite.setAttribute('aria-pressed',String(saved));favorite.innerHTML=saved?'♥ &nbsp; Saved to Favorites':'♡ &nbsp; Add to Favorites'};sync();
      favorite.addEventListener('click',()=>{const saved=read(favoriteKey,[]);localStorage.setItem(favoriteKey,JSON.stringify(saved.includes(key)?saved.filter(value=>value!==key):[...saved,key]));sync()});
      const tabs=[...document.querySelectorAll('.detail-tabs button')];tabs.forEach(old=>{const button=old.cloneNode(true);old.replaceWith(button)});
      const panel=document.querySelector('#tabPanel');
      function showTab(which){document.querySelectorAll('.detail-tabs button').forEach(button=>button.setAttribute('aria-selected',String(button.dataset.tab===which)));panel.innerHTML=which==='details'?`<p>${escapeHtml(item.name)} is part of Simba’s featured product selection. Product information and availability are confirmed by Simba.</p><dl class="facts"><div><dt>Price</dt><dd>RWF ${Number(item.price).toLocaleString('en-US')}</dd></div><div><dt>Collection</dt><dd>${item.sprite==='promo'?'Promotion':item.sprite==='favorites'?'Favorites':'New Arrivals'}</dd></div></dl>`:which==='ingredients'?'<p>Check the product packaging for the latest ingredient and allergen details.</p>':which==='nutrition'?'<p>Check the product packaging for the latest nutrition information.</p>':'<p>Customer reviews are not available in this preview.</p>'}
      document.querySelectorAll('.detail-tabs button').forEach(button=>button.addEventListener('click',()=>showTab(button.dataset.tab)));showTab('details');
    }
  }
})();
