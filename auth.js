import { firebaseConfig } from '/firebase-config.js';
const $ = (s, el = document) => el.querySelector(s);
const make = (tag, cls, text) => { const el = document.createElement(tag); if(cls) el.className=cls; if(text) el.textContent=text; return el; };
const button = (cls, text) => { const b=make('button',cls,text); b.type='button'; return b; };
const googleIcon = `<svg viewBox="0 0 48 48" width="22" height="22" aria-hidden="true"><path fill="#4285F4" d="M43.6 24.5c0-1.4-.1-2.8-.4-4.1H24v7.8h11a9.4 9.4 0 0 1-4.1 6.2v5h6.7c3.9-3.6 6-8.8 6-14.9z"/><path fill="#34A853" d="M24 44c5.5 0 10.1-1.8 13.5-4.8l-6.6-5a12.3 12.3 0 0 1-18.3-6.5H5.8v5.2A20 20 0 0 0 24 44z"/><path fill="#FBBC05" d="M12.6 27.7a12 12 0 0 1 0-7.4v-5.2H5.8a20 20 0 0 0 0 17.8z"/><path fill="#EA4335" d="M24 12c3 0 5.7 1.1 7.8 3l5.8-5.7A19.3 19.3 0 0 0 24 4 20 20 0 0 0 5.8 15.1l6.8 5.2A12 12 0 0 1 24 12z"/></svg>`;
const eye = (visible) => `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>${visible?'<path d="m3 3 18 18"/>':''}</svg>`;
let auth, sdk, user=null, ready, mode='login', busy=false, opener, dialog, desktop, mobile, welcome=null, searchPanel=null, bottomNav=null, drawerTilesGuest=null, drawerTilesUser=null, closeMenu=()=>{};
let authResolved=false, authReadyResolve;
const authReady=new Promise(resolve=>{authReadyResolve=resolve;});
const cachedUser=()=>{try{return JSON.parse(localStorage.getItem('zs-user-cache')||'null');}catch{return null;}};
// Preview-only visual demo login (localhost/127.0.0.1): shows the signed-in header/menu appearance without a real Firebase session. Never active on zeptoshop.site.
// After an explicit Çıxış in Preview the demo must not resurrect, so the guest state (welcome card, "Daxil ol") can be tested; sessionStorage flag lasts for the tab session only.
const previewGuest=()=>{try{return sessionStorage.getItem('zs-preview-guest')==='1';}catch{return false;}};
const previewDemoUser=()=> !previewGuest()&&(location.hostname==='127.0.0.1'||location.hostname==='localhost') ? {uid:'preview-demo',displayName:'Zepto İstifadəçi',email:'demo@zeptoshop.site',photoURL:'',emailVerified:true,providerData:[{providerId:'password'}],metadata:{creationTime:'2026-12-19T00:00:00.000Z'}} : null;
if(previewDemoUser())user=previewDemoUser();
const configured = ['apiKey','authDomain','projectId','appId'].every(k=>typeof firebaseConfig[k]==='string' && firebaseConfig[k].trim());
const errors = {
 'invalid-email':'E-poçt ünvanını düzgün daxil edin.', 'missing-email':'E-poçt ünvanını daxil edin.', 'missing-password':'Şifrəni daxil edin.', 'weak-password':'Şifrə ən azı 6 simvoldan ibarət olmalıdır.', 'password-does-not-meet-requirements':'Şifrə təhlükəsizlik tələblərinə uyğun deyil.', 'invalid-credential':'E-poçt və ya şifrə yanlışdır.', 'invalid-login-credentials':'E-poçt və ya şifrə yanlışdır.', 'wrong-password':'E-poçt və ya şifrə yanlışdır.', 'user-not-found':'E-poçt və ya şifrə yanlışdır.', 'email-already-in-use':'Bu e-poçt artıq qeydiyyatdan keçib. Daxil olmağa çalışın.', 'user-disabled':'Bu hesab deaktiv edilib.', 'too-many-requests':'Çoxsaylı cəhd edildi. Bir qədər sonra yenidən yoxlayın.', 'network-request-failed':'İnternet bağlantısını yoxlayıb yenidən cəhd edin.', 'popup-closed-by-user':'Google giriş pəncərəsi bağlandı. Yenidən cəhd edə bilərsiniz.', 'cancelled-popup-request':'Giriş cəhdi ləğv edildi.', 'popup-blocked':'Brauzer giriş pəncərəsini blokladı. Popup icazəsini aktiv edin.', 'unauthorized-domain':'Bu domen üçün giriş icazəsi verilməyib. Administratorla əlaqə saxlayın.', 'operation-not-allowed':'Bu giriş üsulu hələ aktivləşdirilməyib.', 'account-exists-with-different-credential':'Bu e-poçt başqa giriş üsulu ilə qeydiyyatdan keçib. Həmin üsulla daxil olun.', 'invalid-api-key':'Giriş sistemi düzgün konfiqurasiya edilməyib.', 'configuration-not-found':'Giriş sistemi hələ konfiqurasiya edilməyib.', 'web-storage-unsupported':'Brauzerdə yaddaş icazəsi tələb olunur.', 'internal-error':'Giriş sistemində xəta baş verdi. Yenidən cəhd edin.', 'auth-domain-config-required':'Giriş sistemi hələ konfiqurasiya edilməyib.', 'requires-recent-login':'Təhlükəsizlik üçün yenidən daxil olun.'
};
function message(err){ return errors[String(err?.code||'').replace(/^auth\//,'')] || (err?.code==='setup'?'Giriş sistemi hələ aktivləşdirilməyib.':'Əməliyyat tamamlanmadı. Yenidən cəhd edin.'); }
const searchIndex=[
 {name:'PUBG Mobile',href:'/category/pubg-mobile',type:'Oyun',keywords:'pubg mobile bgmi',img:'/pubg-mobile-cover.webp'},
 {name:'PUBG UC',href:'/category/pubg-uc',type:'Oyun',keywords:'pubg uc unknown cash',img:'/pubg-uc-cover.png'},
 {name:'Free Fire Almaz',href:'/category/free-fire',type:'Oyun',keywords:'free fire ff almaz diamond',img:'/free-fire-cover.webp'},
 {name:'Steam',href:'/category/steam',type:'Oyun',keywords:'steam hesab',img:'/steam-cover.png'},
 {name:'TikTok Jeton',href:'/category/tiktok-jeton',type:'Xidmət',keywords:'tiktok jeton coin',img:'/tiktok-jeton-cover.png'},
 {name:'PUBG Config',href:'/category/pubg-config',type:'Oyun',keywords:'pubg config',img:'/pubg-config-cover.webp'},
 {name:'Roblox Robux',href:'/category/roblox-robux',type:'Oyun',keywords:'roblox robux',img:'/roblox-robux-cover.webp'},
 {name:'Bütün Oyunlar',href:'/',type:'Kateqoriya',keywords:'butun oyunlar kateqoriyalar',img:'/store-icons/pubg-hesablari.svg'},
 {name:'Məhsullar',href:'/page/mehsullar',type:'Səhifə',keywords:'mehsullar',img:'/store-icons/diger-mehsullar.svg'},
 {name:'Xidmətlər',href:'/page/xidmetler',type:'Səhifə',keywords:'xidmetler',img:'/store-icons/telegram-stars.svg'},
 {name:'Səbət',href:'/sebetim/',type:'Səhifə',keywords:'sebet cart alisveris'},
 {name:'İstifadəçi Paneli',href:'/page/hesab/',type:'Hesab',keywords:'hesab balans kabinet wallet shexsi istifadeci paneli'},
 {name:'Əlaqə',href:'/page/elaqe/',type:'Səhifə',keywords:'elaqe contact telefon whatsapp',img:'/store-icons/diger-mehsullar.svg'},
 {name:'FAQ',href:'/page/faq/',type:'Səhifə',keywords:'faq suallar qaydalar odenis'},
 {name:'Haqqımızda',href:'/page/haqqimizda/',type:'Səhifə',keywords:'haqqimizda'},
 {name:'Niyə biz?',href:'/page/niye-biz/',type:'Səhifə',keywords:'niye biz'}
];
// Faza 2: axtarış indeksi catalog.json (bütün məhsullar) + store.json (sections/categories) ilə genişlənir
const searchKindMap={
 uc:{type:'PUBG UC',href:'/category/pubg-uc',img:'/pubg-uc-cover.png'},
 freefire:{type:'Free Fire',href:'/category/free-fire',img:'/free-fire-cover.webp'},
 tiktok:{type:'TikTok Jeton',href:'/category/tiktok-jeton',img:'/tiktok-jeton-cover.png'},
 pubg:{type:'PUBG Mobile',href:'/category/pubg-mobile',img:'/pubg-mobile-cover.webp'},
 steam:{type:'Steam',href:'/category/steam',img:'/steam-cover.png'},
 'steam-count':{type:'Steam',href:'/category/steam',img:'/steam-cover.png'},
 config:{type:'PUBG Config',href:'/category/pubg-config',img:'/pubg-config-cover.webp'}
};
let searchAll=searchIndex.slice();
function buildSearchAll(catalog,store){
 const merged=[],seen=new Set();
 const add=item=>{const key=item.href+'|'+item.name.toLocaleLowerCase('az');if(seen.has(key))return;seen.add(key);merged.push(item);};
 searchIndex.forEach(add);
 if(store&&store.categories)for(const [slug,cat] of Object.entries(store.categories)){
  const section=store.sections&&store.sections[cat.section];
  const base=(section&&section.base)||(cat.section==='xidmetler'?'xidmet':'mehsul');
  add({name:cat.name,href:'/'+base+'/'+slug,type:section?section.heading:'Kateqoriya',keywords:slug+' '+(cat.tagline||''),img:cat.icon||''});
 }
 if(catalog)for(const [key,prod] of Object.entries(catalog)){
  const kind=key.split(':')[0],meta=searchKindMap[kind]||{type:kind,href:'/',img:''};
  const price=Number(prod.price||0)/100;
  add({name:prod.name,href:meta.href,type:meta.type,meta:meta.type+' · '+price.toFixed(2)+' AZN',keywords:key+' '+prod.name+' '+meta.type,img:meta.img});
 }
 searchAll=merged;
}
Promise.all([
 fetch('/catalog.json').then(r=>r.ok?r.json():null).catch(()=>null),
 fetch('/store.json').then(r=>r.ok?r.json():null).catch(()=>null)
]).then(([catalog,store])=>{if(catalog||store)buildSearchAll(catalog,store);}).catch(()=>{});
const searchIconSvg='<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>';
function mountHeader(){
 const h=$('body > header.header'), inner=h&&$('.header-inner',h); if(!inner) return;
 const oldNav=$('nav',inner); const links=oldNav?Array.from(oldNav.querySelectorAll('a'),a=>a.cloneNode(true)):[];
 if(!links.length) return;
 // Existing route-specific menu handlers remain harmless on detached nodes; one shared menu owns all breakpoints.
 h.querySelectorAll('nav, .burger, .zs-header-tools, .zs-mobile-nav, .zs-search-panel, .zs-ticker').forEach(e=>e.remove()); document.querySelectorAll('.zs-menurow,.zs-drawer-backdrop').forEach(e=>e.remove()); h.classList.add('zs-enhanced-header');
 const nav=make('nav','zs-main-nav'); nav.setAttribute('aria-label','Əsas menyu'); links.forEach(a=>nav.append(a));
 const tools=make('div','zs-header-tools');
 desktop=make('div','zs-desktop-auth'); const searchBtn=button('zs-search-btn zs-icon-button',''); searchBtn.innerHTML=searchIconSvg; searchBtn.setAttribute('aria-label','Axtar'); searchBtn.setAttribute('aria-controls','zs-search-panel'); searchBtn.setAttribute('aria-expanded','false'); const burger=button('zs-burger zs-icon-button',''); burger.innerHTML='<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16"/></svg>'; burger.setAttribute('aria-controls','zs-mobile-nav');
 tools.append(desktop,searchBtn,burger); inner.append(nav,tools);
 const mobileNav=make('nav','zs-mobile-nav'); mobileNav.id='zs-mobile-nav'; mobileNav.setAttribute('aria-label','Mobil menyu'); mobile=make('div','zs-mobile-auth'); welcome=make('section','zs-welcome-card'); welcome.hidden=true; welcome.append(make('h2','zs-welcome-title','Zepto Shop-a xoş gəldiniz'),make('p','zs-welcome-sub','Daxil olun: balans, sifarişlər və xallar bir yerdə.'),mobile); mobileNav.prepend(welcome); h.append(mobileNav);
 // Mobile menu extras: close row, shortcut tiles, game links, official contact footer
const menuTop=make('div','zs-menu-top'); const drawerLogo=make('span','zs-drawer-logo'); drawerLogo.innerHTML='ZEPTO <span>SHOP</span>'; menuTop.append(drawerLogo);
const menuCloseBtn=button('zs-menu-close zs-icon-button','×'); menuCloseBtn.setAttribute('aria-label','Menyunu bağla'); menuTop.append(menuCloseBtn); mobileNav.prepend(menuTop); const mobileProfile=make('div','zs-mobile-profile'); menuTop.after(mobileProfile);
const tileIcon=inner=>'<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+inner+'</svg>';
const tile=(icon,label,href,extra='',gate=true)=>{const a=make('a','zs-menu-tile');a.href=href;if(gate)a.dataset.loginGate='1';a.innerHTML=icon+'<span>'+label+'</span>'+extra;return a;};
const tiles=make('div','zs-menu-tiles');
const cartTile=tile(tileIcon('<circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/>'),'Səbət','/sebetim/','<em class="zs-tile-count" hidden>0</em>');
tiles.append(tile(tileIcon('<path d="M6 3h12v18H6z M9 8h6 M9 12h6 M9 16h4"/>'),'Sifarişlərim','/page/hesab/#orders'),cartTile,tile(tileIcon('<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>'),'Xallar','/page/hesab/#bonus'),tile(tileIcon('<path d="M3 14h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2z"/><path d="M21 14h-3a2 2 0 0 1-2 2v3a2 2 0 0 1 2 2h3a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2z"/><path d="M3 14v-2a9 9 0 0 1 18 0v2"/>'),'Dəstək','/page/hesab/#support'));
const tileGate=e=>{const t=e.target.closest('a[data-login-gate]');if(!t)return;if(!(user||cachedUser()||previewDemoUser())){e.preventDefault();closeMenu();open('login',t);}};
tiles.addEventListener('click',tileGate);
// Qonaq tile-ları VatanGame MobileDrawer məntiqi ilə: kateqoriyalar/səbət/əlaqə açıq, balans qonaqda login istəyir
const guestTiles=make('div','zs-menu-tiles'); guestTiles.hidden=true;
const guestCartTile=tile(tileIcon('<path d="M3 4h2l2.4 11.2a2 2 0 0 0 2 1.6h7.7a2 2 0 0 0 2-1.5L21 8H6"/><circle cx="10" cy="20" r="1"/><circle cx="18" cy="20" r="1"/>'),'Səbət','/sebetim/','<em class="zs-tile-count" hidden>0</em>',false);
guestTiles.append(tile(tileIcon('<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>'),'Bütün Kateqoriyalar','/page/kateqoriyalar/','',false),guestCartTile,tile(tileIcon('<path d="M4 7h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h11v3"/><path d="M15 13.5h2"/>'),'Balans','/page/hesab/#wallet'),tile(tileIcon('<path d="M4 14v-2a8 8 0 0 1 16 0v2"/><rect x="2" y="14" width="5" height="7" rx="2"/><rect x="17" y="14" width="5" height="7" rx="2"/>'),'Əlaqə','/page/elaqe/','',false));
guestTiles.addEventListener('click',tileGate);
drawerTilesGuest=guestTiles; drawerTilesUser=tiles;
welcome.after(guestTiles,tiles);
const gamesLabel=make('div','zs-menu-label zs-menu-section-label','MENYU'); mobileNav.append(gamesLabel);
const drawerMenu=make('div','zs-drawer-menu');
for(const [gName,gHref,gImg,gSub] of [
 ['Bütün Oyunlar','/','/store-icons/pubg-hesablari.svg','Bütün kateqoriyalar'],
 ['PUBG Mobile','/category/pubg-mobile','/pubg-mobile-cover.webp','Oyun'],
 ['PUBG UC','/category/pubg-uc','/pubg-uc-cover.png','Unknown Cash'],
 ['Free Fire','/category/free-fire','/free-fire-cover.webp','Almaz'],
 ['Steam','/category/steam','/steam-cover.png','Hesablar'],
  ['TikTok Jeton','/category/tiktok-jeton','/tiktok-jeton-cover.png','Xidmət'],
  ['TikTok Xidmətləri','/xidmet/tiktok-xidmetleri','/store-icons/tiktok-xidmetleri.svg','SMM xidmət'],
  ['Instagram Xidmətləri','/xidmet/instagram-xidmetleri','/store-icons/instagram-xidmetleri.svg','SMM xidmət'],
  ['YouTube Xidmətləri','/xidmet/youtube-xidmetleri','/store-icons/youtube-xidmetleri.svg','SMM xidmət'],
 ['PUBG Config','/category/pubg-config','/pubg-config-cover.webp','Oyun'],
 ['Roblox Robux','/category/roblox-robux','/roblox-robux-cover.webp','Oyun'],
 ['Məhsullar','/page/mehsullar','/store-icons/diger-mehsullar.svg','Kataloq'],
 ['Xidmətlər','/page/xidmetler','/store-icons/telegram-stars.svg','Xidmətlər'],
 ['Niyə biz?','/page/niye-biz','','Haqqımızda'],
 ['FAQ','/page/faq','','Suallar'],
 ['Haqqımızda','/page/haqqimizda','','Haqqımızda'],
 ['Əlaqə','/page/elaqe/','','Əlaqə']
]){const ga=make('a','zs-drawer-link');ga.href=gHref;const thumb=gImg?'<img src="'+gImg+'" width="44" height="44" alt="" loading="lazy">':'<span class="zs-search-item-fallback">'+tileIcon('<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/>')+'</span>';ga.innerHTML=thumb+'<span class="zs-drawer-link-text"><b>'+gName+'</b><small>'+gSub+'</small></span><span class="zs-drawer-link-arrow" aria-hidden="true">›</span>';drawerMenu.append(ga);}
gamesLabel.after(drawerMenu);
const contact=make('div','zs-menu-contact');
const phoneRow=make('div','zs-menu-contact-row'); phoneRow.innerHTML=tileIcon('<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/>'); const phoneLink=make('a','','+994 55 825 43 54'); phoneLink.href='tel:+994558254354'; phoneRow.append(phoneLink); contact.append(phoneRow);
const hoursRow=make('div','zs-menu-contact-row'); hoursRow.innerHTML=tileIcon('<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>')+'<span>24/7 xidmət</span>'; contact.append(hoursRow);
const contactBtns=make('div','zs-menu-contact-btns');
const waBtn=make('a','zs-contact-btn zs-contact-wa'); waBtn.href='https://wa.me/994558254354'; waBtn.target='_blank'; waBtn.rel='noopener'; waBtn.innerHTML=tileIcon('<path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/>')+'<span>WhatsApp</span>';
const callBtn=make('a','zs-contact-btn zs-contact-call'); callBtn.href='tel:+994558254354'; callBtn.innerHTML=tileIcon('<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/>')+'<span>Zəng</span>';
contactBtns.append(waBtn,callBtn); contact.append(contactBtns); mobileNav.append(contact);
// Faza 4: orta hissəni scroll konteynerinə sal (üst/alt bloklar bərkidilir)
const drawerScroll=make('div','zs-drawer-scroll'); [...mobileNav.children].forEach(el=>{if(el!==menuTop&&el!==contact)drawerScroll.append(el);}); mobileNav.insertBefore(drawerScroll,contact);
const drawerBackdrop=make('div','zs-drawer-backdrop'); drawerBackdrop.hidden=true; document.body.append(drawerBackdrop); drawerBackdrop.addEventListener('click',()=>closeMenu());
// Qeyd: header-də əlavə ticker yoxdur — hero-dakı mövcud CANLI zolağı (zs-ticker-live) qalır, təkrar yaranmır
// Qeyd: header altında menurow zolağı yoxdur — istifadəçi istəyinə görə silindi, keçidlər drawer/hero-dadır
// Header search panel: popular suggestions first, live filtering while typing
searchPanel=make('section','zs-search-panel'); searchPanel.id='zs-search-panel'; searchPanel.hidden=true; searchPanel.setAttribute('aria-label','Axtarış');
searchPanel.innerHTML='<div class="zs-search-row"><label class="zs-search-field">'+searchIconSvg+'<input type="search" placeholder="Kateqoriya, oyun və ya məhsul axtar..." aria-label="Axtarış"></label><button type="button" class="zs-search-close zs-search-esc zs-icon-button" aria-label="Axtarışı bağla (Esc)"><kbd>Esc</kbd></button></div><div class="zs-search-label">POPULYAR KATEQORİYALAR</div><div class="zs-search-results"></div><p class="zs-search-empty" hidden>Nəticə tapılmadı</p>';
h.append(searchPanel);
const searchInput=$('input',searchPanel), searchResults=$('.zs-search-results',searchPanel), searchEmpty=$('.zs-search-empty',searchPanel), searchLabel=$('.zs-search-label',searchPanel);
const renderSearch=q=>{const query=(q||'').trim().toLocaleLowerCase('az');const items=(query?searchAll.filter(i=>(i.name+' '+i.keywords+' '+i.type+' '+(i.meta||'')).toLocaleLowerCase('az').includes(query)):searchIndex.slice(0,6)).slice(0,12);searchLabel.textContent=query?'Nəticələr':'POPULYAR KATEQORİYALAR';searchEmpty.hidden=items.length>0;searchResults.replaceChildren(...items.map(i=>{const a=make('a','zs-search-item');a.href=i.href;const sub=i.meta||i.type;const thumb=i.img?'<img class="zs-search-item-thumb" src="'+i.img+'" width="48" height="48" alt="" loading="lazy">':'<span class="zs-search-item-fallback">'+searchIconSvg+'</span>';a.innerHTML=thumb+'<span class="zs-search-item-text">'+i.name+'<small>'+sub+'</small></span><span class="zs-search-arrow" aria-hidden="true">›</span>';return a;}));};
function closeSearch(){if(searchPanel&&!searchPanel.hidden){searchPanel.hidden=true;searchBtn.setAttribute('aria-expanded','false');}}
function openSearch(){closeMenu();searchPanel.hidden=false;searchBtn.setAttribute('aria-expanded','true');renderSearch(searchInput.value);searchInput.focus();}
searchBtn.addEventListener('click',()=>{if(searchPanel.hidden)openSearch();else{closeSearch();searchBtn.focus();}});
$('.zs-search-close',searchPanel).addEventListener('click',()=>{closeSearch();searchBtn.focus();});
searchInput.addEventListener('input',()=>renderSearch(searchInput.value));
searchPanel.addEventListener('keydown',e=>{if(e.key==='Escape'){closeSearch();searchBtn.focus();}});
searchPanel.addEventListener('click',e=>{if(e.target.closest('a'))closeSearch();});
document.addEventListener('click',e=>{if(!h.contains(e.target))closeSearch();});
let drawerCloseTimer=null;
const setMenu=open=>{if(open)closeSearch();burger.setAttribute('aria-expanded',String(open));burger.setAttribute('aria-label',open?'Menyunu bağla':'Menyunu aç');if(open){clearTimeout(drawerCloseTimer);mobileNav.hidden=false;drawerBackdrop.hidden=false;document.documentElement.classList.add('zs-lock');mobileNav.getBoundingClientRect();requestAnimationFrame(()=>requestAnimationFrame(()=>mobileNav.classList.add('is-open')));}else{mobileNav.classList.remove('is-open');drawerBackdrop.hidden=true;if(!document.querySelector('.zs-user.is-open'))document.documentElement.classList.remove('zs-lock');const delay=matchMedia('(prefers-reduced-motion: reduce)').matches?0:360;drawerCloseTimer=setTimeout(()=>{if(!mobileNav.classList.contains('is-open'))mobileNav.hidden=true;},delay);}};
 closeMenu=()=>setMenu(false); setMenu(false); menuCloseBtn.addEventListener('click',()=>closeMenu()); burger.addEventListener('click',()=>{const willOpen=mobileNav.hidden;if(willOpen)document.querySelectorAll('.zs-profile-menu[open]').forEach(d=>{d.open=false;});setMenu(willOpen);});
 mobileNav.addEventListener('click',e=>{if(e.target.closest('a'))closeMenu();});
 document.addEventListener('click',e=>{if(!h.contains(e.target))closeMenu();});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!mobileNav.hidden&&!dialog?.open){closeMenu();burger.focus();}});
 matchMedia('(min-width: 1200px)').addEventListener('change',()=>{closeMenu();closeSearch();}); window.addEventListener('pageshow',()=>{closeMenu();closeSearch();});
 // Fixed bottom mobile navigation (phone sizes only, styled in auth.css)
if(!document.querySelector('.zs-bottom-nav')){
 bottomNav=make('nav','zs-bottom-nav'); bottomNav.setAttribute('aria-label','Mobil naviqasiya');
 const path=location.pathname.replace(/\/index\.html$/,'/')||'/';
 const svgIcon=inner=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+inner+'</svg>';
 const bottomItem=(href,icon,label,active,extraCls='')=>{const a=make('a','zs-bottom-item '+extraCls+(active?' is-active':''));a.href=href;a.innerHTML='<span class="zs-bottom-ic">'+icon+'</span><span class="zs-bottom-label">'+label+'</span>';return a;};
 const homeIcon=svgIcon('<path d="M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>');
 const gameIcon=svgIcon('<rect x="2" y="6" width="20" height="12" rx="6"/><path d="M7 12h4M9 10v4M15 11h.01M18 13h.01"/>');
 const walletIcon='<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h11v3"/><path d="M15 13.5h2"/></svg>';
 const cartBottomIcon=svgIcon('<path d="M3 4h2l2.4 11.2a2 2 0 0 0 2 1.6h7.7a2 2 0 0 0 2-1.5L21 8H6"/><circle cx="10" cy="20" r="1"/><circle cx="18" cy="20" r="1"/>');
 const loginIcon=svgIcon('<path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4M10 17l5-5-5-5M15 12H3"/>');
 const balanceItem=make('a','zs-bottom-item zs-bottom-balance-wrap'+(path.startsWith('/page/hesab')?' is-active':'')); balanceItem.href='/page/hesab/#wallet'; balanceItem.innerHTML='<span class="zs-bottom-balance-icon"><span class="zs-bottom-balance-inner">'+walletIcon+'</span></span><span>Balans</span>';
bottomNav.append(bottomItem('/',homeIcon,'Ana səhifə',path==='/'),bottomItem('/page/mehsullar',gameIcon,'Oyunlar',path.startsWith('/category/')||path.startsWith('/page/mehsullar')||path.startsWith('/page/xidmetler')),balanceItem,(()=>{const a=bottomItem('/sebetim/',cartBottomIcon,'Səbət',path.startsWith('/sebetim'));a.style.position='relative';a.insertAdjacentHTML('beforeend','<span class="zs-cart-badge" hidden>0</span>');return a;})());
 const loginItem=button('zs-bottom-item zs-bottom-login',''); loginItem.innerHTML='<span class="zs-bottom-ic">'+loginIcon+'</span><span class="zs-bottom-label">Daxil ol</span>'; loginItem.addEventListener('click',()=>{if(user||cachedUser()||previewDemoUser()){const ub=document.querySelector('.zs-user-btn');if(ub)ub.click();else location.href='/page/hesab/';}else open('login',loginItem);}); bottomNav.append(loginItem);
 document.body.append(bottomNav);
}
renderUser(); updateCartBadge(); document.dispatchEvent(new Event('zepto:header-ready'));
}
const menuIcons={profile:'M20 21v-2a7 7 0 0 0-14 0v2 M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8',orders:'M6 3h12v18H6z M9 8h6 M9 12h6 M9 16h4',wallet:'M2 7.5C2 6.12 3.12 5 4.5 5h15c1.38 0 2.5 1.12 2.5 2.5v9c0 1.38-1.12 2.5-2.5 2.5h-15A2.5 2.5 0 0 1 2 16.5z M2 10.5h20 M6.5 15.5h3',favorites:'M12 21 4 13C-2 6 7 1 12 8c5-7 14-2 8 5z',settings:'M12 3v3 M12 18v3 M3 12h3 M18 12h3 M5 5l2 2 M17 17l2 2 M5 19l2-2 M17 7l2-2 M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8',logout:'M10 17l5-5-5-5 M15 12H3 M14 4h6v16h-6'};
const menuIcon=k=>k==='wallet'?`<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="6" width="18" height="12" rx="3"/><path d="M16 12h5"/></svg>`:`<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${menuIcons[k]}"/></svg>`;
let menuWallet=null;
function updateWallet(){document.querySelectorAll('[data-zs-wallet]').forEach(el=>{const w=menuWallet?.uid===user?.uid?menuWallet:null;el.textContent=w?(el.dataset.zsWallet==='balance'?(Number(w.balance||0)/100).toFixed(2)+' AZN':String(Number(w.bonus||0))):(el.dataset.zsWallet==='balance'?'0.00 AZN':'0');});}
document.addEventListener('zepto:wallet',e=>{const changed=menuWallet?.avatar!==e.detail?.avatar;menuWallet=e.detail;if(changed&&desktop?.querySelector('.zs-upanel'))renderUser();else updateWallet();});
document.addEventListener('zepto:profile',renderUser);
function closeUserMenu(){const w=document.querySelector('.zs-user.is-open');if(!w)return;w.classList.remove('is-open');const p=document.querySelector('.zs-upanel');if(p)p.classList.remove('is-open');const b=w.querySelector('.zs-user-btn');if(b)b.setAttribute('aria-expanded','false');const bd=w.querySelector('.zs-sheet-backdrop')||document.querySelector('.zs-sheet-backdrop');if(bd)bd.hidden=true;if(!mobileNav||mobileNav.hidden||!mobileNav.classList.contains('is-open'))document.documentElement.classList.remove('zs-lock');if(p&&p.parentElement===document.body)w.append(p,bd);}
function updateCartBadge(){let n=0;try{const c=JSON.parse(localStorage.getItem('zs-cart')||'{"items":[]}');n=(c.items||[]).reduce((s,i)=>s+(i.qty||0),0);}catch{}document.querySelectorAll('.zs-dotcount,.zs-tile-count,.zs-cart-badge').forEach(el=>{el.hidden=!n;el.textContent=String(n);});}
document.addEventListener('zs:cart-changed',updateCartBadge);
document.addEventListener('pointerdown',e=>{const w=document.querySelector('.zs-user.is-open');const openPanel=document.querySelector('.zs-upanel.is-open');if(w&&!w.contains(e.target)&&!(openPanel&&openPanel.contains(e.target)))closeUserMenu();});
// Panel/drawer açıq olanda arxa səhifənin wheel/touch ilə scroll-unun qarşısı (yalnız açıq sahə sürüşür)
if(!window.__zsScrollLockGuard){window.__zsScrollLockGuard=true;const scrollGuard=e=>{if(document.documentElement.classList.contains('zs-lock')&&!(e.target.closest&&e.target.closest('.zs-upanel,.zs-mobile-nav')))e.preventDefault();};document.addEventListener('wheel',scrollGuard,{passive:false});document.addEventListener('touchmove',scrollGuard,{passive:false});}
document.addEventListener('keydown',e=>{if(e.key==='Escape'){const w=document.querySelector('.zs-user.is-open');if(w){closeUserMenu();w.querySelector('.zs-user-btn')?.focus();}}});
function renderUser(){
 document.querySelector('.zs-mobile-profile')?.replaceChildren();
 for(const host of [desktop,mobile]){
  if(!host)continue; host.replaceChildren();
  const cu=user||(!authResolved?cachedUser():null)||previewDemoUser();if(!cu){if(!authResolved){host.append(make('span','zs-auth-loading'));continue;}const login=button('zs-auth-btn zs-outline','Daxil ol'), register=button('zs-auth-btn zs-primary','Qeydiyyat'); if(host===mobile){login.innerHTML='<svg class="zs-btn-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4M10 17l5-5-5-5M15 12H3"/></svg><span>Daxil ol</span>';register.innerHTML='<svg class="zs-btn-icon" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg><span>Üzv Ol</span>';} login.addEventListener('click',()=>open('login',login));register.addEventListener('click',()=>open('register',register));host.append(login,register);continue;}
  const name=cu.displayName||cu.email?.split('@')[0]||'İstifadəçi';const avatar=make('span','zs-avatar');const avatarCore=make('span','zs-avatar-core',Array.from(name.trim())[0]?.toLocaleUpperCase('az')||'Z');avatar.append(avatarCore,make('i','zs-online'));
  if(cu.photoURL){try{const url=new URL(cu.photoURL);if(url.protocol==='https:'){const img=make('img');img.src=url.href;img.alt='';img.referrerPolicy='no-referrer';img.addEventListener('error',()=>img.remove());avatarCore.append(img);}}catch{}}
  const identity=make('div','zs-identity');identity.append(avatar,make('span','zs-profile-name',name));
  const account=make('a','zs-auth-btn zs-primary','Şəxsi kabinet');account.href='/page/hesab/'; const logout=button('zs-auth-btn zs-outline','Çıxış');logout.addEventListener('click',async()=>{logout.disabled=true;try{sessionStorage.setItem('zs-preview-guest','1');}catch{}try{localStorage.removeItem('zs-user-cache');await sdk.signOut(auth);user=null;closeUserMenu();renderUser();closeMenu();}catch(e){localStorage.removeItem('zs-user-cache');user=null;closeUserMenu();renderUser();open('login',logout);show(message(e));}finally{logout.disabled=false;}});
  if(host===desktop){
    const handle=cu.email?cu.email.split('@')[0]:'';
    const uidDigits=String(cu.uid||'').replace(/\D/g,'');
    const shortId=!cu.uid?null:(uidDigits.length>=6?'#'+uidDigits.slice(0,6):(()=>{let h=7;for(const c of String(cu.uid))h=(h*31+c.charCodeAt(0))>>>0;return '#'+String(100000+(h%900000));})());
    const upIcons={
      grid:'<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>',
      user:'<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
      chat:'<path d="M21 11.5a8.4 8.4 0 0 1-12.3 7.5L3 21l2-5.5A8.5 8.5 0 1 1 21 11.5z"/>',
      star:'<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>',
      list:'<path d="M8 6h13M8 12h13M8 18h13M3.01 6H3M3.01 12H3M3.01 18H3"/>',
      card:'<rect x="2" y="5" width="20" height="14" rx="3"/><path d="M2 10h20M6 15h4"/>',
      history:'<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l4 2"/>',
      headset:'<path d="M3 14h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M21 14h-3a2 2 0 0 1-2 2v3a2 2 0 0 1 2 2h1a2 2 0 0 1 2-2z"/><path d="M3 14v-2a9 9 0 0 1 18 0v2"/>',
      cart:'<circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.6h7.7a2 2 0 0 0 2-1.5L21 8H6"/>',
      wallet:'<rect x="3" y="6" width="18" height="12" rx="3"/><path d="M16 12h5"/>',
      plus:'<path d="M12 5v14M5 12h14"/>',
      arrow:'<path d="M5 12h14M13 6l6 6-6 6"/>',
      check:'<path d="M20 6 9 17l-5-5"/>',
      heart:'<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>',
      bell:'<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
      chevD:'<path d="m6 9 6 6 6-6"/>',
      chevR:'<path d="m9 18 6-6-6-6"/>',
      logout:'<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5"/><path d="M21 12H9"/>',
      settings:'<path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/>'
    };
    const upIcon=(k,s=19)=>`<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${upIcons[k]||''}</svg>`;
    const wrap=make('div','zs-user');
    const btn=make('button','zs-user-btn');btn.type='button';btn.setAttribute('aria-haspopup','true');btn.setAttribute('aria-expanded','false');btn.setAttribute('aria-label','Hesabım');
    const nm=make('span','zs-user-nm');nm.append(make('b','',name));if(handle)nm.append(make('small','','@'+handle));
    btn.append(avatar,nm);const cv=make('span','zs-user-cv');cv.innerHTML=upIcon('chevD',15);btn.append(cv);
    const panel=make('div','zs-upanel');panel.setAttribute('role','menu');panel.setAttribute('aria-label','Hesabım');
    const head=make('div','zs-upanel-head');
    const avLg=avatar.cloneNode(true);avLg.classList.add('zs-avatar-lg');
    const who=make('div','zs-upanel-who');who.append(make('b','',name));
    const tags=make('div','zs-upanel-tags');
    if(shortId)tags.append(make('span','zs-id-badge',shortId));
    if(handle)tags.append(make('span','','@'+handle));
    if(cu.emailVerified){const ok=make('span','is-ok');ok.innerHTML=upIcon('check',11)+'<span>Təsdiqlənmiş</span>';tags.append(ok);}
    who.append(tags);
    const gear=make('a','zs-icon-btn zs-icon-btn-sm');gear.href='/page/hesab/#settings';gear.setAttribute('aria-label','Profil və təhlükəsizlik');gear.innerHTML=upIcon('settings',17);
    head.append(avLg,who,gear);panel.append(head);
    const stats=make('div','zs-upanel-stats');
    const statG=make('div','zs-stat zs-stat-green');statG.innerHTML='<small>'+upIcon('wallet',14)+'Balans</small>';
    const balB=make('b','zs-num');balB.dataset.zsWallet='balance';balB.textContent='0.00 AZN';
    const balA=make('a','');balA.href='/page/hesab/#wallet';balA.innerHTML='Artır'+upIcon('plus',13);
    statG.append(balB,balA);
    const statGold=make('div','zs-stat zs-stat-gold');statGold.innerHTML='<small><svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" stroke="none" aria-hidden="true"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>Xallar</small>';
    const bonB=make('b','zs-num');bonB.dataset.zsWallet='bonus';bonB.textContent='0';
    const bonA=make('a','');bonA.href='/page/hesab/#bonus';bonA.innerHTML='Balansa çevir'+upIcon('arrow',13);
    statGold.append(bonB,bonA);
    stats.append(statG,statGold);panel.append(stats);
    const quick=make('div','zs-upanel-quick');
    const qCart=make('a','');qCart.href='/sebetim/';qCart.innerHTML=upIcon('cart',19)+'<span>Səbət</span>';const badge=make('em','zs-dotcount');badge.hidden=true;qCart.append(badge);
    const qOrders=make('a','');qOrders.href='/page/hesab/#orders';qOrders.innerHTML=upIcon('list',19)+'<span>Sifarişlərim</span>';
    const qSupport=make('a','');qSupport.href='/page/hesab/#support';qSupport.innerHTML=upIcon('headset',19)+'<span>Dəstək</span>';
    quick.append(qCart,qOrders,qSupport);panel.append(quick);
    const upLink=(ic,label,href)=>{const a=make('a','zs-upanel-link');a.href=href;a.innerHTML=`<span class="zs-upanel-ic">${upIcon(ic,16)}</span><span>${label}</span><span class="zs-upanel-go">${upIcon('chevR',15)}</span>`;return a;};
    const menu=make('div','zs-upanel-menu');
    menu.append(make('div','zs-upanel-lh','Şəxsi Kabinet'));
    for(const [ic,label,href] of [['grid','İdarə Paneli','/page/hesab/'],['user','Profil və təhlükəsizlik','/page/hesab/#settings'],['star','Xallar','/page/hesab/#bonus'],['heart','Seçilmişlər','/page/hesab/#favorites'],['bell','Bildirişlər','/page/hesab/#notifications']])menu.append(upLink(ic,label,href));
    menu.append(make('div','zs-upanel-lh','Sifarişlər və ödənişlər'));
    for(const [ic,label,href] of [['list','Sifarişlərim','/page/hesab/#orders'],['card','Balans Yüklə','/page/hesab/#wallet'],['history','Balans tarixçəsi','/page/hesab/#history'],['settings','Parametrlər','/page/hesab/#settings']])menu.append(upLink(ic,label,href));
    panel.append(menu);
    const foot=make('div','zs-upanel-foot');
    const help=make('a','zs-btn zs-btn-sm');help.href='/page/hesab/#support';help.innerHTML=upIcon('headset',17)+'Kömək və dəstək';
    logout.className='zs-btn zs-btn-sm zs-btn-danger';logout.replaceChildren();logout.innerHTML=upIcon('logout',17);logout.append(document.createTextNode('Çıxış'));
    foot.append(help,logout);panel.append(foot);
    const backdrop=make('div','zs-sheet-backdrop');backdrop.hidden=true;
    const mq=window.matchMedia('(max-width: 760px)');
    const applyMode=()=>{const sheet=mq.matches;panel.classList.toggle('is-sheet',sheet);if(!sheet&&panel.parentElement===document.body)wrap.append(panel,backdrop);const open=wrap.classList.contains('is-open');backdrop.hidden=!open;document.documentElement.classList.toggle('zs-lock',open);};
    const closeUp=()=>{wrap.classList.remove('is-open');panel.classList.remove('is-open');btn.setAttribute('aria-expanded','false');backdrop.hidden=true;if(!mobileNav||!mobileNav.classList.contains('is-open'))document.documentElement.classList.remove('zs-lock');if(panel.parentElement===document.body)wrap.append(panel,backdrop);};
    const openUp=()=>{wrap.classList.add('is-open');panel.classList.add('is-open');btn.setAttribute('aria-expanded','true');closeMenu();if(mq.matches){const ftr=document.querySelector('footer.footer');if(ftr)ftr.before(panel,backdrop);else document.body.append(panel,backdrop);}applyMode();updateCartBadge();};
    btn.addEventListener('click',()=>{wrap.classList.contains('is-open')?closeUp():openUp();});
    panel.addEventListener('click',e=>{if(e.target.closest('a'))closeUp();});
    backdrop.addEventListener('click',closeUp);
    if(mq.addEventListener)mq.addEventListener('change',applyMode);else if(mq.addListener)mq.addListener(applyMode);
    wrap.append(btn,panel,backdrop);host.append(wrap);
    applyMode();
   } else if(host===mobile){
    const wrap=document.querySelector('.zs-mobile-profile'); if(wrap){const head=make('div','zs-mobile-profile-head'); const personText=make('div','zs-menu-person-text'); personText.append(make('strong','','Xoş gəldin, '+name),make('span','zs-mobile-profile-email',cu.email||'')); const balLine=make('div','zs-drawer-balance-line'); balLine.innerHTML='<small>ƏSAS BALANS</small>'; const balVal=make('b',''); balVal.dataset.zsWallet='balance'; balVal.textContent='0.00 AZN'; balLine.append(balVal); personText.append(balLine); head.append(avatar,personText); const addBtn=make('a','zs-drawer-add','+ Artır'); addBtn.href='/page/hesab/#wallet'; head.append(addBtn); const tagRow=make('div','zs-drawer-tags'); const uidD=String(cu.uid||'').replace(/\D/g,''); const shortCode=!cu.uid?null:(uidD.length>=6?'#'+uidD.slice(0,6):(()=>{let hh=7;for(const ch of String(cu.uid))hh=(hh*31+ch.charCodeAt(0))>>>0;return '#'+String(100000+(hh%900000));})()); if(shortCode)tagRow.append(make('span','','UID '+shortCode)); if(cu.emailVerified)tagRow.append(make('span','is-ok','Təsdiqlənmiş')); if(tagRow.children.length)personText.append(tagRow); const mLinks=make('div','zs-mobile-profile-links'); for(const [k,label] of [['wallet','Balansı artır'],['profile','Şəxsi kabinet'],['orders','Sifarişlərim'],['favorites','Seçilmişlər'],['settings','Parametrlər']]){const link=make('a','zs-menu-item');link.href='/page/hesab/#'+k;link.innerHTML=menuIcon(k);link.append(make('span','',label),make('span','zs-menu-arrow','›'));mLinks.append(link);} logout.className='zs-menu-item zs-mobile-logout'; logout.replaceChildren(); logout.innerHTML=menuIcon('logout'); logout.append(make('span','','Hesabdan çıxış')); wrap.append(head,mLinks,logout);}
   }

  }
  const currentUser=user||(!authResolved?cachedUser():null)||previewDemoUser(); if(welcome)welcome.hidden=!authResolved||!!currentUser; if(drawerTilesGuest)drawerTilesGuest.hidden=!!currentUser; if(drawerTilesUser)drawerTilesUser.hidden=!currentUser; const bottomLoginEl=document.querySelector('.zs-bottom-login'); if(bottomLoginEl){const bottomLoginLabel=bottomLoginEl.querySelector('.zs-bottom-label'); if(bottomLoginLabel)bottomLoginLabel.textContent=currentUser?'Hesab':'Daxil ol'; const bottomSvg=bottomLoginEl.querySelector('svg'); if(bottomSvg)bottomSvg.outerHTML=currentUser?'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4M10 17l5-5-5-5M15 12H3"/></svg>';}
  updateWallet();
}
function mountDialog(){
 if(document.querySelector('.zs-dialog')){dialog=document.querySelector('.zs-dialog');return;}
 dialog=make('dialog','zs-dialog');dialog.setAttribute('aria-labelledby','zs-auth-title');
 dialog.innerHTML=`<div class="zs-dialog-inner"><button type="button" class="zs-close zs-icon-button" aria-label="Pəncərəni bağla">×</button><div class="zs-auth-brand">ZEPTO <span>SHOP</span></div><h2 id="zs-auth-title"></h2><p class="zs-auth-sub"></p><div class="zs-auth-tabs" role="group" aria-label="Giriş üsulu"><button type="button" data-tab="login">Daxil ol</button><button type="button" data-tab="register">Üzv ol</button></div><form novalidate><label class="zs-field" data-field="name" hidden>Ad və ya Nickname<span class="zs-input-wrap"><span class="zs-field-ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg></span><input name="name" autocomplete="nickname" maxlength="60" placeholder="Adınız"></span><small></small></label><label class="zs-field" data-field="email">E-poçt<span class="zs-input-wrap"><span class="zs-field-ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg></span><input type="email" name="email" autocomplete="email" placeholder="ad@example.com" required></span><small></small></label><label class="zs-field" data-field="password">Şifrə<span class="zs-password-wrap zs-input-wrap"><span class="zs-field-ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="10" width="16" height="11" rx="3"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></svg></span><input type="password" name="password" autocomplete="current-password" placeholder="Ən azı 6 simvol" minlength="6" required><button type="button" class="zs-eye" aria-label="Şifrəni göstər">${eye(false)}</button></span><small></small></label><div class="zs-login-options"><label><input name="remember" type="checkbox" checked> Məni xatırla</label><button type="button" class="zs-link" data-tab="reset">Şifrəmi unutdum?</button></div><div class="zs-auth-message" role="status" aria-live="polite" hidden></div><button type="submit" class="zs-auth-btn zs-primary zs-submit"></button></form><div class="zs-auth-divider">və ya</div><button type="button" class="zs-google">${googleIcon} Google ilə davam et</button><button type="button" class="zs-link zs-back" data-tab="login" hidden>← Daxil ol bölməsinə qayıt</button></div>`;
 document.body.append(dialog);
 $('.zs-close',dialog).addEventListener('click',()=>dialog.close());dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();}});
 dialog.addEventListener('close',()=>{document.documentElement.classList.remove('zs-modal-open');if(opener?.isConnected&&opener.getClientRects().length)opener.focus();else $('.zs-burger')?.focus();});
 dialog.querySelectorAll('[data-tab]').forEach(b=>b.addEventListener('click',()=>{if(!busy)setMode(b.dataset.tab);}));
 $('.zs-eye',dialog).addEventListener('click',()=>{const p=$('[name=password]',dialog);p.type=p.type==='password'?'text':'password';const b=$('.zs-eye',dialog);b.innerHTML=eye(p.type==='text');b.setAttribute('aria-label',p.type==='text'?'Şifrəni gizlət':'Şifrəni göstər');});
 const form=$('form',dialog);form.addEventListener('input',e=>{if(e.target.matches('.zs-field input'))validate(e.target);});form.addEventListener('submit',submit);
 $('.zs-google',dialog).addEventListener('click',google);
}
function show(text='',ok=false){const box=$('.zs-auth-message',dialog);box.textContent=text;box.hidden=!text;box.classList.toggle('zs-success',ok);}
function setMode(next){mode=next; const reset=mode==='reset', reg=mode==='register';
 $('#zs-auth-title',dialog).textContent=reset?'Şifrəni bərpa et':reg?'Hesab yarat':'Xoş gəlmisiniz!';
 $('.zs-auth-sub',dialog).textContent=reset?'E-poçtunuza şifrəni sıfırlama linki göndərək.':reg?'Zepto Shop-a qoşulun.':'Zepto Shop hesabınıza daxil olun.';
 for(const selector of ['.zs-auth-tabs','.zs-google','.zs-auth-divider'])$(selector,dialog).hidden=reset;
 $('[data-field=name]',dialog).hidden=!reg;$('[data-field=password]',dialog).hidden=reset;$('.zs-login-options',dialog).hidden=mode!=='login';$('.zs-back',dialog).hidden=!reset;
 dialog.querySelectorAll('.zs-auth-tabs button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.tab===mode)));
 const p=$('[name=password]',dialog);p.type='password';p.value='';p.autocomplete=reg?'new-password':'current-password';$('.zs-eye',dialog).innerHTML=eye(false);$('.zs-eye',dialog).setAttribute('aria-label','Şifrəni göstər');
 dialog.querySelectorAll('.zs-field input').forEach(i=>{i.removeAttribute('aria-invalid');i.closest('.zs-field').querySelector('small').textContent='';});
 $('.zs-submit',dialog).innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4M10 17l5-5-5-5M15 12H3"/></svg><span>'+(reset?'Bərpa linkini göndər':reg?'Qeydiyyatdan keç':'Daxil ol')+'</span>';show();
}
function open(next,trigger){opener=trigger;closeMenu();if(!dialog.open){$('[name=email]',dialog).value='';$('[name=name]',dialog).value='';}setMode(next);if(!dialog.open)dialog.showModal();document.documentElement.classList.add('zs-modal-open');(next==='register'?$('[name=name]',dialog):$('[name=email]',dialog)).focus();}
function validate(input){const name=input.name, val=input.value;let error='';if(name==='name'&&!val.trim())error='Adınızı daxil edin.';if(name==='email'&&(!val.trim()||input.validity.typeMismatch))error='Düzgün e-poçt ünvanı daxil edin.';if(name==='password'&&val.length<6)error='Şifrə ən azı 6 simvol olmalıdır.';input.setAttribute('aria-invalid',String(!!error));input.closest('.zs-field').querySelector('small').textContent=error;return !error;}
function setBusy(value){busy=value;dialog.querySelectorAll('form button, .zs-google, [data-tab]').forEach(b=>b.disabled=value);$('.zs-submit',dialog).setAttribute('aria-busy',String(value));}
async function ensure(){if(!configured)throw {code:'setup'};await ready;if(!auth)throw {code:'auth/network-request-failed'};}
async function persistence(){await sdk.setPersistence(auth,mode!=='login'||$('[name=remember]',dialog).checked?sdk.browserLocalPersistence:sdk.browserSessionPersistence);}
async function submit(e){e.preventDefault();if(busy)return;const form=e.currentTarget, fields=[...form.querySelectorAll('.zs-field:not([hidden]) input')];if(!fields.map(validate).every(Boolean))return;show();setBusy(true);try{await ensure();const email=form.elements.email.value.trim(),password=form.elements.password.value;if(mode==='reset'){await sdk.sendPasswordResetEmail(auth,email);show('Əgər bu e-poçtla hesab mövcuddursa, bərpa linki göndərildi. Spam qovluğunu da yoxlayın.',true);return;}await persistence();if(mode==='register'){const result=await sdk.createUserWithEmailAndPassword(auth,email,password);try{await sdk.updateProfile(result.user,{displayName:form.elements.name.value.trim()});user=result.user;renderUser();await sdk.sendEmailVerification(result.user);show("Təsdiqləmə linki e-poçtunuza göndərildi. Linki açın, sonra şəxsi kabinetdə təsdiqi yoxlayın.",true);return;}catch{show('Hesab yaradıldı, lakin ad saxlanmadı.',true);return;}}else await sdk.signInWithEmailAndPassword(auth,email,password);dialog.close();}catch(err){if(mode==='reset' && err?.code==='auth/user-not-found')show('Əgər bu e-poçtla hesab mövcuddursa, bərpa linki göndərildi. Spam qovluğunu da yoxlayın.',true);else show(message(err));}finally{setBusy(false);}}
async function google(){if(busy)return;show();setBusy(true);try{await ensure();await persistence();const provider=new sdk.GoogleAuthProvider();provider.setCustomParameters({prompt:'select_account'});await sdk.signInWithPopup(auth,provider);dialog.close();}catch(err){show(message(err));}finally{setBusy(false);}}
async function initFirebase(){if(!configured){authResolved=true;authReadyResolve();return;}try{const appSdk=await import('https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js');sdk=await import('https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js');auth=sdk.getAuth(appSdk.initializeApp(firebaseConfig));auth.languageCode='az';sdk.onAuthStateChanged(auth,current=>{authResolved=true;user=current||previewDemoUser();authReadyResolve();try{if(current)localStorage.setItem('zs-user-cache',JSON.stringify({displayName:current.displayName||'',email:current.email||'',photoURL:(current.photoURL&&current.photoURL.startsWith('https://'))?current.photoURL:''}));else localStorage.removeItem('zs-user-cache');}catch{}renderUser();document.dispatchEvent(new Event('zepto:auth'));});}catch(e){auth=null;authResolved=true;authReadyResolve();renderUser();console.warn('Zepto authentication initialization failed',e?.code||'network');}}
function mountProgress(){
 if($('#zs-topbar'))return;
 const bar=make('div','zs-topbar');bar.id='zs-topbar';bar.setAttribute('aria-hidden','true');bar.innerHTML='<i></i>';document.body.append(bar);
 let count=0;const renderBar=()=>bar.classList.toggle('is-on',count>0);
 const start=()=>{count++;renderBar();},stop=()=>{count=Math.max(0,count-1);renderBar();};
 document.addEventListener('zepto:progress-start',start);
 document.addEventListener('zepto:progress-stop',stop);
 window.addEventListener('pageshow',e=>{if(e.persisted){count=0;renderBar();}});
 document.addEventListener('click',e=>{const a=e.target.closest('a[href]');if(!a||a.target||a.hasAttribute('download'))return;const href=a.getAttribute('href');if(!href||href.startsWith('#')||href.startsWith('mailto:')||href.startsWith('tel:'))return;try{const u=new URL(a.href,location.href);if(u.origin!==location.origin||u.href===location.href)return;start();setTimeout(stop,8000);}catch{}});
 start();
 authReady.then(()=>{const done=()=>setTimeout(stop,350);if(document.readyState==='complete')done();else window.addEventListener('load',done,{once:true});});
}
function init(){mountDialog();mountHeader();mountProgress();ready=initFirebase();setTimeout(()=>{if(!authResolved){authResolved=true;authReadyResolve();renderUser();document.dispatchEvent(new Event('zepto:auth'));}},10000);}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();

export { auth, sdk, user, authResolved, authReady, open as openAuth, ready };
