// Zepto payment polling fix 20261126-v2
import {auth,sdk,user,authResolved,authReady,openAuth,ready} from '/auth.js?v=plan20261227d';
import {firebaseConfig} from '/firebase-config.js';
// Preview-only demo cabinet (localhost): auth.js signs in a fake demo user, so show an empty cabinet instead of calling the live API.
const isPreviewDemo=()=>user?.uid==='preview-demo';
const previewDemoState=()=>({profile:{balance:0,bonus:0,completed_count:0,spent:0,favorite_count:0,favorites:(()=>{try{const v=JSON.parse(localStorage.getItem('zs-preview-favorites')||'[]');return Array.isArray(v)?v:[];}catch{return[];}})(),photo_url:'',public_uid:'12345',prefs:{},seen:[]},orders:[],topups:[{id:'849201',amount:500,status:'pending',created:new Date().toISOString()}],ledger:[],notifications:[],admin:false});
const root=document.querySelector('#zs-shop');let catalogue={},state=null,tab='profile',filter='all',calling=null,loading=false,previousPending=null,orderSearch='',notificationsUnreadOnly=false,notificationsExpanded=false,bonusHistoryExpanded=false,historyDetailId=null,historyFilter='all',historySearch='',historyShowCount=5,supportPrefillData=null,avatarData=null;const az=n=>(Number(n||0)/100).toFixed(2)+' ₼';const status=v=>({pending:'Gözləmədə',processing:'Gözləmədə',done:'Tamamlandı',cancelled:'Ləğv edildi'}[v]||v);const payStatus=v=>({pending:"Təsdiq gözləyir",approved:"Təsdiqləndi",done:"Ödəniş təsdiqləndi",rejected:"Rədd edildi",cancelled:"Ödəniş rədd edildi"}[v]||v);const monthsAZ=['Yanvar','Fevral','Mart','Aprel','May','İyun','İyul','Avqust','Sentyabr','Oktyabr','Noyabr','Dekabr'];const date=v=>{if(v==null||v==='')return '—';const d=new Date(v);if(!Number.isFinite(+d))return '—';const parts=Object.fromEntries(new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Baku',day:'numeric',month:'numeric',year:'numeric',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(d).map(p=>[p.type,p.value]));return `${Number(parts.day)} ${monthsAZ[Number(parts.month)-1]} ${parts.year}, ${parts.hour}:${parts.minute}`;};const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));const uid=()=>crypto.randomUUID();const msg=(e)=>(e?.code?.startsWith('functions/')||e?.message==='Əvvəlcə e-poçtunuzu təsdiqləyin.')?e.message:'Əməliyyat tamamlanmadı. Bağlantını yoxlayın.';
async function call(action,extra={}){if(user?.uid==='preview-demo')throw Error('Preview demo rejimi — bu əməliyyatlar yalnız canlı saytda işləyir.');if(!user)throw Error('Daxil olun');if(['buy','topup'].includes(action)){await user.reload();if(!user.emailVerified)throw Error('Əvvəlcə e-poçtunuzu təsdiqləyin.');}const token=await user.getIdToken(['buy','topup','delete'].includes(action));const r=await fetch('https://zepto-shop-api.zeptoshopaze.workers.dev/shop',{method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+token},body:JSON.stringify({action,...extra}),cache:'no-store'});const j=await r.json();if(!r.ok)throw Object.assign(new Error(j.error||'Bağlantı xətası.'),{code:'functions/backend'});return j;}
const notify=(s)=>{const e=document.querySelector('#zs-notice');if(e)e.textContent=s;};
const tabs={profile:'Profilim',orders:'Sifarişlərim',cart:'Səbətim',wallet:'Balansım',history:'Balans Tarixçəsi',bonus:'Bonuslarım',favorites:'Seçilmişlər',notifications:'Bildirişlər',settings:'Parametrlər',support:'Dəstək xidməti'};
const uiIcons={"overview": "M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z", "profile": "M20 21v-2a7 7 0 0 0-14 0v2 M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8", "orders": "M6 3h12v18H6z M9 8h6 M9 12h6 M9 16h4", "cart": "M2.5 3h2l2.6 12.5a2 2 0 0 0 2 1.5h8.7a2 2 0 0 0 2-1.6L21.5 7H6", "delivered": "M4 7l8-4 8 4v10l-8 4-8-4z M4 7l8 4 8-4 M12 11v10", "wallet": "M2 7.5C2 6.12 3.12 5 4.5 5h15c1.38 0 2.5 1.12 2.5 2.5v9c0 1.38-1.12 2.5-2.5 2.5h-15A2.5 2.5 0 0 1 2 16.5z M2 10.5h20 M6.5 15.5h3", "history": "M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5M12 7v5l3 2", "bonus": "M3 8h18v5H3z M5 13v8h14v-8 M12 8v13 M12 8C4 8 5 1 9 4l3 4 M12 8c8 0 7-7 3-4z", "favorites": "M12 21 4 13C-2 6 7 1 12 8c5-7 14-2 8 5z", "notifications": "M18 8a6 6 0 0 0-12 0c0 8-3 8-3 10h18c0-2-3-2-3-10 M10 21h4", "settings": "M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.38a2 2 0 0 0-.73-2.73l-.15-.1a2 2 0 0 1-1-1.72v-.51a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2Z M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z", "support": "M3 13v-2a9 9 0 0 1 18 0v2 M3 12h4v7H3z M17 12h4v7h-4z M17 19l-3 2h-3", "upload": "M12 16V3 M7 8l5-5 5 5 M4 15v6h16v-6", "copy": "M9 9h11v12H9z M15 9V3H4v12h5", "plus": "M12 5v14 M5 12h14", "edit": "M4 20h4L20 8l-4-4L4 16z M14 6l4 4", "trash": "M4 7h16 M9 7V4h6v3 M6 7l1 14h10l1-14 M10 11v6 M14 11v6"};
const ico=k=>k==='wallet'?`<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="6" width="18" height="12" rx="3"/><path d="M16 12h5"/></svg>`:k==='cart'?`<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="21" r="1.6"/><circle cx="19" cy="21" r="1.6"/><path d="M2.5 3h2l2.6 12.5a2 2 0 0 0 2 1.5h8.7a2 2 0 0 0 2-1.6L21.5 7H6"/></svg>`:k==='clock'?`<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>`:`<svg aria-hidden="true" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="${uiIcons[k]||uiIcons.overview}"/></svg>`;
const empty=(k,t,d,link=true)=>`<div class="zs-panel zs-empty-state"><div class="zs-empty-icon">${ico(k)}</div><h3>${t}</h3><p>${d}</p>${link?'<a class="zs-action" href="/#catalog-cards">Kataloqa keçid →</a>':''}</div>`;
const badge=(st,label)=>`<span class="zs-badge zs-${esc(st)}">${esc(label)}</span>`;
const kindIcon=k=>{const q=String(k).split(':')[0];const m={pubg:['#243d2a','#a4d084','M4 15v-3a8 8 0 0 1 16 0v3H4z M7 15v5h10v-5 M4 12h16'],uc:['#392c16','#facc58','M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18 M8 8v5a2 2 0 0 0 4 0V8 M17 9a2 2 0 0 0-3 2v2a2 2 0 0 0 3 2'],tiktok:['#20172e','#49e6e9','M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18 M13 7v8a2 2 0 1 1-2-2 M13 7c0 2 2 3 4 3'],steam:['#132e4b','#8dccff','M16 5a4 4 0 1 0 0 8 4 4 0 0 0 0-8 M13 11l-5 7 M4 14l6 3a3 3 0 1 1-3 4l-5-3'],config:['#36204f','#c084fc','M12 3l7 6-7 12L5 9z M5 9h14 M9 9l3 12 3-12']};const [bg,col,path]=m[q]||m.config;return `<svg class="zs-kind" width="44" height="44" viewBox="0 0 44 44" aria-hidden="true"><rect width="44" height="44" rx="10" fill="${bg}"/><g transform="translate(10 10)" fill="none" stroke="${col}" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="${path}"/></g></svg>`;};
const heart=`<svg class="zs-heart-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78Z"/></svg><span class="heart-spark" aria-hidden="true"></span><span class="heart-spark" aria-hidden="true"></span><span class="heart-spark" aria-hidden="true"></span><span class="heart-spark" aria-hidden="true"></span><span class="heart-spark" aria-hidden="true"></span><span class="heart-spark" aria-hidden="true"></span>`;
const favoritePending=new Map();let favoriteRevision=0;
function favoriteOn(k){return favoritePending.get(k)?.enabled??(state?.profile?.favorites||[]).includes(k);}
function setFavoriteLocal(k,on){if(!state?.profile)return;const keys=new Set(state.profile.favorites||[]);on?keys.add(k):keys.delete(k);state.profile.favorites=[...keys];}
function paintFavorite(b,on,pop=false){b.classList.toggle('active',on);b.classList.toggle('is-active',on);b.setAttribute('aria-pressed',String(on));b.setAttribute('aria-label',on?'Seçilmişlərdən çıxar':'Seçilmişlərə əlavə et');if(!b.querySelector('.zs-heart-icon'))b.innerHTML=heart;if(!b.querySelector('.heart-spark'))b.insertAdjacentHTML('beforeend','<span class="heart-spark" aria-hidden="true"></span>'.repeat(6));}
function showFavoriteToast(t){document.querySelectorAll('.zs-fav-toast').forEach(e=>e.remove());const e=document.createElement('div');e.className='zs-fav-toast';e.setAttribute('role','status');e.textContent=t;document.body.append(e);setTimeout(()=>e.classList.add('is-leaving'),2200);setTimeout(()=>e.remove(),2500);}
function paintFavoriteKey(k,on,pop=false){document.querySelectorAll('button[data-favorite]').forEach(b=>{if(b.dataset.favorite===k)paintFavorite(b,on,pop);});}
async function toggleFavorite(b){if(!user){openAuth('login');return;}const k=b.dataset.favorite;if(favoritePending.has(k))return;const session=user.uid,old=favoriteOn(k),enabled=!old;const op={enabled};favoritePending.set(k,op);favoriteRevision++;setFavoriteLocal(k,enabled);paintFavoriteKey(k,enabled,true);try{if(isPreviewDemo()){try{localStorage.setItem('zs-preview-favorites',JSON.stringify(state.profile.favorites||[]));}catch{}}else{await call('favorite',{key:k,enabled});if(user?.uid!==session||favoritePending.get(k)!==op)return;setFavoriteLocal(k,enabled);}if(user?.uid===session&&favoritePending.get(k)===op)showFavoriteToast(enabled?'İstək siyahısına əlavə edildi':'İstək siyahısından çıxarıldı');}catch(err){if(user?.uid!==session||favoritePending.get(k)!==op)return;setFavoriteLocal(k,old);paintFavoriteKey(k,old);showFavoriteToast(msg(err));}finally{if(user?.uid===session&&favoritePending.get(k)===op){favoritePending.delete(k);favoriteRevision++;if(root&&state&&root.dataset.page!=='admin'&&tab==='favorites')render();decorate();}}}

function orderReference(order) { return String(order.code || order.id || ""); }
function shortOrderReference(order) {
    const reference = orderReference(order);
    return reference.length <= 12 ? reference : reference.replace(/-/g, "").slice(0, 8).toUpperCase();
}
function orderCard(o){return `<article class="zs-panel zs-order" data-search="${esc((o.name+' '+orderReference(o)).toLowerCase())}"><div class="zs-row"><button class="zs-order-copy-trigger" type="button" data-order-copy data-copy="${esc(orderReference(o))}" aria-label="Tam sifariş nömrəsini kopyala" title="Tam sifariş nömrəsini kopyala"><span class="zs-order-copy-pill"><code>#${esc(shortOrderReference(o))}</code><svg class="zs-order-copy-symbol" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/></svg><svg class="zs-order-copy-check" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12 4 4L19 6"/></svg></span><span class="zs-order-copy-status" role="status"></span></button>${badge(o.status,status(o.status))}</div><div class="zs-row zs-order-main">${orderPackageIcon(o.key, o.name)}<div><strong>${esc(o.name)}</strong><p>${esc(date(o.created))}</p></div><strong>${az(o.price)}</strong></div><div class="zs-order-actions"><button data-detail="${esc(o.id)}">Məlumatlara bax</button>${o.status==='done'?`<button class="zs-reorder" data-buy="${esc(o.key)}">Yenidən al</button>`:''}</div></article>`;}
function details(o){const d=document.createElement('dialog');d.className='zs-buy-dialog zs-detail zod-premium';const fields=(label,value,secret=false,hidden=false)=>value?`
<div class="zod-field">
    <div class="zod-label">
        ${secret?`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="4" y="10" width="16" height="11" rx="3"/><path d="M8 10V6a4 4 0 0 1 8 0v4"/></svg>`:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="5" width="18" height="14" rx="3"/><path d="m3 7 9 6 9-6"/></svg>`}
        <span>${label}</span>
    </div>
    <div class="zod-field-row">
        <input readonly type="${hidden?'password':'text'}" autocomplete="off" aria-label="${esc(label)}" value="${esc(value)}">
        ${hidden?`<button type="button" class="zod-eye" data-eye>Göstər</button>`:''}
        <button type="button" class="zod-copy" data-copy="${esc(value)}" aria-label="Kopyala">${ico('copy')}</button>
    </div>
</div>`:'';const k=o.key.split(':')[0];const configFile=k==='config'&&o.status==='done';d.innerHTML=`<div class="zod-header">
    <span class="zod-header-icon">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">
            <path d="m3 7 9-5 9 5v10l-9 5-9-5V7Z"/>
            <path d="m3 7 9 5 9-5M12 12v10M7.5 4.5l9 5"/>
        </svg>
    </span>
    <div class="zod-heading">
        <h2>Sifariş məlumatları</h2>
        <p>${o.status==='done'?'Məhsulunuz təhvil verildi':'Sifarişinizin cari vəziyyəti'}</p>
    </div>
    <button type="button" class="zod-close" data-close aria-label="Bağla">×</button>
</div>
<div class="zod-product">
    <div class="zod-product-icon">
        ${orderPackageIcon(o.key, o.name)}
    </div>
    <div class="zod-product-info">
        <strong>${esc(o.name)}</strong>
        ${badge(o.status,o.status==='done'?'✓ Tamamlandı':status(o.status))}
    </div>
    <strong class="zod-price">${az(o.price)}</strong>
</div>${fields(k==='uc'?'Oyunçu ID-si':k==='tiktok'?'Qəbul edən hesab':'Alıcı qeydi',o.target)}${o.status==='done'?(k==='uc'?fields('Voucher / aktivasiya kodu',o.login)+fields('Təhvil qeydi',o.note):k==='steam'?fields('Steam hesabının giriş adı',o.login)+fields('Şifrə',o.password,true,true)+fields('Təhvil qeydi',o.note):fields(['tiktok','config'].includes(k)?'Voucher / aktivasiya kodu':'Login / E-poçt',o.login)+fields('Şifrə',o.password,true)+fields('Təhvil qeydi',o.note)):''}${configFile?`<div class="zs-config-download"><strong>Zepto Shop Premium Config.zip</strong><button class="zs-action" data-config-download="${esc(o.id)}">Config-i yüklə</button><p role="status"></p><p class="zs-config-note"><strong>Vacib qeyd:</strong> Config-i tətbiq etdikdən sonra oyuna daxil olarkən Firewall VPN-i aktiv edin.</p></div>`:''}<button type="button" class="zod-close-main" data-close>Bağla</button><div class="zod-safe"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="m12 3 8 3v6c0 5-8 9-8 9s-8-4-8-9V6l8-3Z"/><path d="m9 12 2 2 4-4"/></svg> Sifariş məlumatları</div>`;document.body.append(d);d.addEventListener('close',()=>d.remove());d.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;if(b.hasAttribute('data-config-download')){b.disabled=true;const statusEl=d.querySelector('.zs-config-download [role=status]');try{statusEl.textContent='Fayl hazırlanır…';const token=await user.getIdToken();const r=await fetch('https://zepto-shop-api.zeptoshopaze.workers.dev/shop',{method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+token},body:JSON.stringify({action:'configDownload',id:b.dataset.configDownload}),cache:'no-store'});if(!r.ok){const j=await r.json();throw Error(j.error||'Yükləmə alınmadı.');}const url=URL.createObjectURL(await r.blob());const a=document.createElement('a');a.href=url;a.download='Zepto Shop Premium Config.zip';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);statusEl.textContent='Yükləmə başladıldı.';}catch(err){statusEl.textContent=err.message;}finally{b.disabled=false;}return;}if(b.hasAttribute('data-close'))d.close();if(b.hasAttribute('data-eye')){const i=b.parentElement.querySelector('input');i.type=i.type==='password'?'text':'password';b.textContent=i.type==='text'?'Gizlət':'Göstər';}if(b.hasAttribute('data-copy'))await copyFeedback(b);});d.showModal();}

async function copyFeedback(b){
 let copied=false;
 try{await navigator.clipboard.writeText(b.dataset.copy);copied=true;}catch{
  try{const ta=document.createElement('textarea');ta.value=b.dataset.copy;ta.setAttribute('readonly','');ta.style.position='fixed';ta.style.opacity='0';document.body.appendChild(ta);ta.select();copied=document.execCommand('copy');ta.remove();}catch{}
 }
 if(!copied){notify('Kopyalama alınmadı.');return;}
            if (b.dataset.orderCopy !== undefined) {
                clearTimeout(b.orderCopyTimer);
                const status = b.querySelector(".zs-order-copy-status");
                b.classList.add("is-order-copied");
                status.textContent = "Kopyalandı";
                b.orderCopyTimer = setTimeout(() => {
                    b.classList.remove("is-order-copied");
                    status.textContent = "";
                }, 2000);
                return;
            }
        const html=b.innerHTML;b.textContent='✓ Kopyalandı';b.classList.add('zs-copied');setTimeout(()=>{b.innerHTML=html;b.classList.remove('zs-copied');},2000);}
let paymentHistoryExpanded=false;
function applyHistoryFilter(){
 const q=historySearch.trim().toLowerCase().replace(/^#/,'');
 let any=false;
 document.querySelectorAll('#zs-history-entries .zs-hcard').forEach(el=>{
  const match=(historyFilter==='all'||el.dataset.histStatus===historyFilter)&&(!q||(el.dataset.search||'').includes(q));
  const idx=Number(el.dataset.idx||0);
  el.hidden=!(match&&(idx<5||paymentHistoryExpanded));
  if(match)any=true;
 });
 const nr=document.querySelector('.zs-history-noresults');
 if(nr){nr.hidden=any;nr.textContent=q?'Axtarışa uyğun əməliyyat tapılmadı':'Bu statusda əməliyyat yoxdur';}
}
function maybePrefillSupport(){
 if(tab!=='support')return;
 const params=new URLSearchParams(location.search);
 const tx=(params.get('tx')||'').trim();
 if(tx){const amtRaw=(params.get('amount')||'').trim();supportPrefillData={tx,amount:/^\d+(\.\d{1,2})?$/.test(amtRaw)?amtRaw:'0.00',appliedMsg:''};}
 if(!supportPrefillData)return;
 const sel=document.querySelector('#zs-topic');
 const ta=document.querySelector('#zs-support-text');
 if(!sel||!ta)return;
 const topicText=`Ödəniş problemi (#${supportPrefillData.tx})`;
 const msgText=`Salam, #${supportPrefillData.tx} nömrəli ${supportPrefillData.amount} ₼ məbləğində m10 ödənişim hələ də təsdiq gözləyir. Zəhmət olmasa yoxlayardınız.`;
 let changed=false;
 if(!Array.from(sel.options).some(o=>o.text===topicText)){const op=document.createElement('option');op.textContent=topicText;sel.appendChild(op);}
 if(sel.value!==topicText){sel.value=topicText;changed=true;}
 if(ta.value===''||ta.value===supportPrefillData.appliedMsg){if(ta.value!==msgText){ta.value=msgText;changed=true;}supportPrefillData.appliedMsg=msgText;}
 if(tx)history.replaceState(null,'',location.pathname+'#support');
 if(changed){
  sel.dispatchEvent(new Event('change',{bubbles:true}));
  ta.dispatchEvent(new Event('input',{bubbles:true}));
  requestAnimationFrame(()=>{const f=document.getElementById('support-form');if(f)f.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});});
 }
}
function paymentReceiptHTML(x){
 const amt=x.amount||x.bonus||0;
 const tone=x.isPay?({pending:'pending',approved:'success',done:'success',rejected:'danger',cancelled:'danger'}[x.status]||'pending'):(amt<0?'danger':'success');
 const ref=x.orderNo||x.order_no||x.reference_id||x.id||'—';
 const iconSvg=(inner)=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${inner}</svg>`;
 const icon=tone==='success'?iconSvg('<path d="M20 6 9 17l-5-5"/>'):tone==='danger'?iconSvg('<path d="M18 6 6 18M6 6l12 12"/>'):iconSvg('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>');
 const live=x.isPay&&x.status==='pending'?'<span class="zs-rcpt__live"><i></i>Canlı</span>':'';
 const supportBtn=x.isPay&&x.status==='pending'?`<a class="zs-hsupport" href="/page/hesab/?tx=${encodeURIComponent(String(ref))}&amount=${(amt/100).toFixed(2)}#support-form">${ico('support')}Problem var? Dəstəyə yaz<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17L17 7M9 7h8v8"/></svg></a>`:'';
 return `<div class="zs-rcpt-actions"><button type="button" class="zs-rcpt-btn zs-rcpt-back" data-history-back><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m12 19-7-7 7-7"/><path d="M19 12H5"/></svg>Tarixçəyə qayıt</button><span class="zs-rcpt-actions__right"><button type="button" class="zs-rcpt-btn" data-history-back>${ico('history')}Balans Tarixçəsi</button><button type="button" class="zs-rcpt-btn zs-rcpt-btn--primary" data-tab="wallet">${iconSvg('<path d="M12 5v14M5 12h14"/>')}Balansı artır</button></span></div><section class="zs-panel zs-rcpt is-${tone}${x.isPay&&x.status==='pending'?' is-flash':''}" style="--zi:0"><div class="zs-rcpt__top"><span class="zs-rcpt__ic">${icon}</span><div class="zs-rcpt__mid"><span class="zs-hstatus is-${tone}"><i></i>${x.isPay?payStatus(x.status):esc(x.type||'Balans əməliyyatı')}</span><b class="zs-rcpt__amt">${x.isPay&&amt>0?'+':''}${az(amt)}</b>${x.isPay?`<small class="zs-rcpt__sub">${x.status==='pending'?'Gözlənilən məbləğ':'Hesabınıza keçən məbləğ'}</small>`:''}</div>${live}</div><div class="zs-rcpt__cut" aria-hidden="true"></div><dl class="zs-rcpt__rows"><div><dt>Əməliyyat nömrəsi</dt><dd>#${esc(String(ref))}</dd></div><div><dt>Məbləğ</dt><dd>${az(amt)}</dd></div><div><dt>Komissiya</dt><dd>0.00 ₼</dd></div><div><dt>Tarix</dt><dd>${esc(date(x.created))}</dd></div><div><dt>Ödəniş üsulu</dt><dd>${x.isPay?'m10':esc(x.type||'Balans')}</dd></div>${x.isPay?`<div><dt>Status</dt><dd>${payStatus(x.status)}</dd></div>`:''}${x.isPay&&x.status==='pending'?'<div><dt>Təsdiq müddəti</dt><dd>5–15 dəqiqə</dd></div>':''}</dl>${supportBtn}</section>`;
}
function paymentHistoryHTML(){
 const entries=[...state.topups.map(x=>({...x,isPay:true})),...state.ledger.filter(x=>!state.topups.some(y=>y.id===x.reference_id))].sort((a,b)=>b.created-a.created).slice(0,20);
 if(historyDetailId){const one=entries.find(e=>String(e.id)===String(historyDetailId));if(one)return paymentReceiptHTML(one);historyDetailId=null;}
 const rows=entries.map((x,i)=>{
  const amt=x.amount||x.bonus||0;
  const tone=x.isPay?({pending:'pending',approved:'success',done:'success',rejected:'danger',cancelled:'danger'}[x.status]||'pending'):(amt<0?'danger':'success');
  const typeText=String(x.type||'').toLowerCase();
  const isBonus=x.bonus!=null&&x.bonus!==0;
  const kind=x.isPay?'topup':isBonus?(amt<0?'bonus-spend':'bonus-credit'):/refund|geri|qaytar/.test(typeText)?'refund':(amt<0&&/alış|alis|sifariş|sifaris|purchase|payment|ödəniş/.test(typeText))?'purchase':'other';
  const kindTitle=x.isPay?'m10 ödənişi':kind==='bonus-credit'?'10% bonus qazanıldı':kind==='bonus-spend'?'Bonus istifadəsi':kind==='refund'?'Geri ödəniş':kind==='purchase'?'Alış-veriş':(x.type||'Balans əməliyyatı');
  const ref=x.orderNo||x.order_no||x.reference_id||x.id||'—';
  const thumb=x.isPay?'<img class="zs-history-logo" src="/m10-mark.svg?v=4" width="40" height="40" alt="m10">':kind==='purchase'?`<span class="zs-history-generic">${ico('cart')}</span>`:kind==='bonus-credit'||kind==='bonus-spend'?`<span class="zs-history-generic">${ico('bonus')}</span>`:kind==='refund'?`<span class="zs-history-generic">${ico('history')}</span>`:`<span class="zs-history-generic">${ico('wallet')}</span>`;
  const clock='<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>';
  const chev='<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';
  const note=x.isPay?(x.status==='pending'?['Təxmini təsdiq müddəti','5–15 dəqiqə ərzində']:(x.status==='rejected'||x.status==='cancelled')?['Qeyd',x.rejectionReason||'Ödəniş rədd edildi']:['Qeyd','Balansınıza əlavə edildi']):['Qeyd',amt<0?'Balansınızdan çıxıldı':'Balansınıza əlavə edildi'];
  const copySvg='<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="8" y="8" width="13" height="13" rx="3"/><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3"/></svg>';
  const live=x.isPay&&x.status==='pending'?'<span class="zs-hlive"><i></i>Canlı</span>':'';
  const statusPill=x.isPay?`<span class="zs-hstatus is-${tone}"><i></i>${payStatus(x.status)}</span>`:'';
  const histKey=x.isPay?({pending:'pending',approved:'done',done:'done',rejected:'cancelled',cancelled:'cancelled'}[x.status]||'pending'):'done';
  const searchText=(String(ref)+' '+kindTitle+' '+date(x.created)+' '+az(amt)).toLowerCase();
  return `<article data-id="${esc(x.id)}" data-hist-status="${histKey}" data-search="${esc(searchText)}" data-idx="${i}" class="zs-hcard is-${tone}${i===0&&x.isPay&&x.status==='pending'?' is-flash':''}${i>=historyShowCount?' zs-history-extra':''}" style="--zi:${i}"${i>=historyShowCount?' hidden':''}><div class="zs-hcard__head" data-history-open title="Qəbzə bax"><div class="zs-hcard__thumb">${thumb}</div><div class="zs-hcard__main"><div class="zs-hcard__title">${esc(kindTitle)}</div><div class="zs-hcard__chips"><span class="zs-hchip">${clock}${esc(date(x.created))}</span>${live}</div></div><div class="zs-hcard__side"><b class="zs-hcard__sum zs-history-amount ${amt<0?'is-negative':(x.isPay&&x.status==='pending')?'is-pending-sum':'is-positive'}">${x.isPay&&amt>0?'+':''}${az(amt)}</b>${statusPill}</div><button type="button" class="zs-hcard__toggle" data-history-details aria-expanded="false"><span>Ətraflı</span>${chev}</button></div><div class="zs-hcard__details" hidden><div><small>Əməliyyat nömrəsi</small><b>#${esc(String(ref))}<button type="button" class="zs-hcopy" data-copy="${esc(String(ref))}" aria-label="Nömrəni kopyala">${copySvg}</button></b></div><div><small>Əməliyyat növü</small><b>${x.isPay?'Balans artımı':esc(kindTitle)}</b></div><div><small>Komissiya</small><b>0.00 ₼</b></div><div><small>${note[0]}</small><b>${esc(note[1])}</b></div>${x.isPay&&x.status==='pending'?`<a class="zs-hsupport" href="/page/hesab/?tx=${encodeURIComponent(String(ref))}&amount=${(amt/100).toFixed(2)}#support-form">${ico('support')}Problem var? Dəstəyə yaz<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17L17 7M9 7h8v8"/></svg></a>`:''}</div></article>`;
 }).join('');
 return `<section class="zs-panel" id="zs-payment-history"><h2>Balans tarixçəsi</h2><div class="zs-row zs-orders-tools"><div class="zs-filters">${[['all','Hamısı'],['done','Təsdiqlənmiş'],['pending','Gözləyən'],['cancelled','Ləğv edilən']].map(([k,v])=>`<button type="button" data-hist-filter="${k}" aria-pressed="${historyFilter===k}">${v}</button>`).join('')}</div></div><div id="zs-history-entries">${rows||empty('wallet','Hələ əməliyyat yoxdur','Əməliyyatlarınız burada görünəcək.',false)}</div><p class="zs-order-noresults zs-history-noresults" hidden></p>${entries.length>5?`<div class="zs-history-actions"><button type="button" class="zs-history-toggle" data-history-toggle aria-controls="zs-history-entries" aria-expanded="${paymentHistoryExpanded}"><span>${paymentHistoryExpanded?'Daha az göstər':'Daha çox göstər'}</span><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></button></div>`:''}</section>`;
}
function togglePaymentHistory(button){paymentHistoryExpanded=!paymentHistoryExpanded;const panel=button.closest('#zs-payment-history');panel.querySelectorAll('.zs-history-extra').forEach(row=>{row.hidden=!paymentHistoryExpanded;if(paymentHistoryExpanded&&typeof row.animate==='function'&&!matchMedia('(prefers-reduced-motion: reduce)').matches)row.animate([{opacity:0,transform:'translateY(-6px)'},{opacity:1,transform:'translateY(0)'}],{duration:240,easing:'ease-out'});});button.setAttribute('aria-expanded',String(paymentHistoryExpanded));button.querySelector('span').textContent=paymentHistoryExpanded?'Daha az göstər':'Daha çox göstər';if(!paymentHistoryExpanded)button.scrollIntoView({block:'nearest',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});applyHistoryFilter();}

function updateWalletLive(){const history=root.querySelector("#zs-payment-history");if(!history)return false;const template=document.createElement("template");template.innerHTML=paymentHistoryHTML();if(!history.isEqualNode(template.content.firstElementChild))history.replaceWith(template.content.firstElementChild);const p=state.profile;const balance=root.querySelector(".zs-wallet-grid .zs-balance-card:not(.zs-rewards-card) strong");if(balance)balance.textContent=az(p.balance);const reward=root.querySelector(".zs-wallet-grid .zs-rewards-card strong");if(reward)reward.innerHTML=`${Number(p.bonus||0)} <small>xal</small>`;const rewardNote=root.querySelector(".zs-wallet-grid .zs-rewards-card > small");if(rewardNote)rewardNote.textContent=az(p.bonus)+" · bonus balansı";return true;}
function renderSkeleton(){if(!root)return;const tabSkel=Object.values(tabs).map(v=>`<button type="button" tabindex="-1" aria-hidden="true"><span class="zs-nav-icon"><span class="zs-skel zs-skel-dot"></span></span><span class="zs-skel zs-skel-line" style="width:${Math.min(92,38+v.length*7)}px"></span></button>`).join('');root.innerHTML=`<div class="zs-title"><div><span class="zs-kicker">ZEPTO / HESAB MƏRKƏZİ</span><h1>Şəxsi kabinet</h1><p>Alışlarınızı, balansınızı və profilinizi bir yerdən idarə edin.</p></div></div><div class="zs-dashboard zs-skel-wrap" aria-busy="true" aria-live="polite"><aside class="zs-sidebar"><section class="zs-identity-card zs-skel-card"><div class="zs-person"><span class="zs-skel zs-skel-avatar"></span><div style="flex:1;min-width:0"><span class="zs-skel zs-skel-line" style="width:70%;display:block;margin-bottom:9px"></span><span class="zs-skel zs-skel-line" style="width:90%;display:block;height:8px"></span></div></div><span class="zs-skel zs-skel-line" style="width:100%;display:block;height:28px;margin-top:14px;border-radius:7px"></span></section><nav class="zs-tabs zs-tabs-skel" aria-hidden="true">${tabSkel}</nav><span class="zs-skel zs-skel-line zs-skel-signout"></span></aside><div class="zs-workspace"><div class="zs-wallet-grid"><section class="zs-balance-card zs-skel-card"><span class="zs-skel zs-skel-line" style="width:42%;height:10px"></span><strong class="zs-skel zs-skel-line" style="width:58%;height:30px;margin-top:4px"></strong><small class="zs-skel zs-skel-line" style="width:72%;height:9px"></small></section><section class="zs-balance-card zs-rewards-card zs-skel-card"><span class="zs-skel zs-skel-line" style="width:46%;height:10px"></span><strong class="zs-skel zs-skel-line" style="width:34%;height:30px;margin-top:4px"></strong><small class="zs-skel zs-skel-line" style="width:64%;height:9px"></small></section></div><section class="zs-panel zs-profile-hero zs-skel-card"><div class="zs-hero-person"><span class="zs-skel zs-skel-avatar zs-skel-avatar-lg"></span><div class="zs-hero-name"><span class="zs-skel zs-skel-line" style="width:45%;height:18px;display:block;margin-bottom:10px"></span><span class="zs-skel zs-skel-line" style="width:32%;display:block"></span></div></div><div class="zs-hero-actions"><span class="zs-skel zs-skel-line" style="width:150px;height:40px;border-radius:10px"></span></div></section><div class="zs-profile-stats">${[1,2,3,4].map(()=>`<section class="zs-panel zs-profile-stat zs-skel-card"><span class="zs-skel zs-skel-line" style="width:55%;height:9px"></span><strong class="zs-skel zs-skel-line" style="width:48%;height:22px"></strong><small class="zs-skel zs-skel-line" style="width:75%;height:8px"></small></section>`).join('')}</div></div></div>`;}
function render(){if(!root)return;if(tab!=='history')historyDetailId=null;if(!authResolved){renderSkeleton();return;}if(tab==='cart'){location.assign('/sebetim/');return;}if(!user){root.innerHTML='<h1>Zepto Shop</h1><p>Şəxsi kabinet üçün hesabınıza daxil olun.</p><button class="zs-action" data-login>Daxil ol</button>';return;}if(!state){renderSkeleton();return;}if(root.dataset.page==='admin'){renderAdmin();return;}const p=state.profile;const shortUid=/^[1-9][0-9]{4}$/.test(String(p.public_uid))?String(p.public_uid):'';const name=user.displayName||user.email||'İstifadəçi';const google=user.providerData.find(x=>x.providerId==='google.com');const photo=(p.photo_url&&/^(https:\/\/|data:image\/)/.test(p.photo_url))?p.photo_url:(google?.photoURL?.startsWith('https://')?google.photoURL:'');const avatar=photo?`<img class="zs-avatar-large" src="${esc(photo)}" alt="Profil şəkli" referrerpolicy="no-referrer">`:`<div class="zs-avatar-large">${esc(name.charAt(0).toUpperCase())}</div>`;root.innerHTML=`<div class="zs-title"><div><span class="zs-kicker">ZEPTO / HESAB MƏRKƏZİ</span><h1>Şəxsi kabinet</h1><p>Alışlarınızı, balansınızı və profilinizi bir yerdən idarə edin.</p></div>${tab!=='profile'?`<button class="zs-action" data-tab="wallet">${ico('wallet')} Balansı artır</button>`:''}</div><div class="zs-dashboard"><aside class="zs-sidebar">${tab!=='profile'?`<section class="zs-identity-card"><div class="zs-person">${avatar}<div><strong>${esc(name)}</strong><p>${esc(user.email)}</p></div></div><button class="zs-uid" ${shortUid?`data-copy="${shortUid}"`:'disabled'}>UID: ${shortUid||'—'} ${ico('copy')}</button>${state.admin?'<a href="/page/admin/">İdarəetmə paneli →</a>':''}</section>`:''}<nav class="zs-tabs" aria-label="Kabinet bölmələri">${Object.entries(tabs).map(([k,v])=>`<button data-tab="${k}" aria-selected="${tab===k}"><span class="zs-nav-icon">${ico(k)}</span><span>${v}</span><span class="zs-chevron">›</span></button>`).join('')}</nav><button class="zs-signout" data-action="logout">Hesabdan çıxış</button></aside><div class="zs-workspace">${tab==='profile'?'':`<div class="zs-wallet-grid"><section class="zs-balance-card${tab==='wallet'?' zs-card-active':''}"><span>${ico('wallet')} ƏSAS BALANS</span><strong>${az(p.balance)}</strong><small>Alış-veriş üçün mövcud vəsait</small></section><section class="zs-balance-card zs-rewards-card${tab==='bonus'?' zs-card-active':''}"><span>${ico('bonus')} ZEPTO REWARDS</span><strong>${p.bonus||0} <small>xal</small></strong><small>${az(p.bonus)} · bonus balansı</small></section></div>`}<div id="zs-notice" role="status"></div>${!user.emailVerified?'<section class="zs-panel"><p>Alış və balans artırımı üçün e-poçtunuzu təsdiqləyin.</p><button data-action="verify">Link göndər</button> <button data-action="checkverify">Təsdiqi yoxla</button></section>':''}<section id="zs-content" aria-label="${tabs[tab]}"></section><button class="zs-signout zs-signout-mobile" data-action="logout">Hesabdan çıxış</button></div></div>`;const c=root.querySelector('#zs-content'),orders=[...state.orders].sort((a,b)=>b.created-a.created);if(tab==='profile')c.innerHTML=`<section class="zs-panel zs-profile-hero"><div class="zs-hero-person">${avatar}<div class="zs-hero-name"><h2>${esc(name)}</h2><p>Qeydiyyat: ${esc(date(user.metadata.creationTime).split(',')[0])}</p><button class="zs-hero-uid" ${shortUid?`data-copy="${shortUid}"`:'disabled'} title="UID-ni kopyala">UID: ${shortUid||'—'} ${ico('copy')}</button></div>${badge(user.emailVerified?'done':'pending',user.emailVerified?'✓ Təsdiqlənmiş Hesab':'E-poçt təsdiqlənməyib')}</div><div class="zs-hero-actions"><button class="zs-action zs-balance-load-btn" data-tab="wallet">${ico('wallet')} + Balans Yüklə</button></div></section><div class="zs-profile-stats">${[['wallet','ƏSAS BALANS',az(p.balance),'Alış-veriş üçün mövcud vəsait','Balansım'],['bonus','BONUS BALANSI',`${Number(p.bonus||0)} Xal`,'100 xal = 1 ₼','Bonuslarım'],['orders','SİFARİŞ STATİSTİKASI',`${Number(p.completed_count??orders.filter(o=>o.status==='done').length)}`,`Tamamlanan · ${az(p.spent)} xərclənən`,'Sifarişlərimə keç'],['favorites','SEÇİLMİŞLƏR',`${Number(p.favorite_count??(p.favorites||[]).length)}`,'Bəyəndiyiniz məhsullar','Seçilmişlərə keç']].map(([k,t,v,d,l])=>`<article class="zs-panel zs-profile-stat zs-stat-${k}"><span class="zs-stat-label">${ico(k)} ${t}</span><strong>${v}</strong><small>${d}</small><button data-tab="${k}">${l} →</button></article>`).join('')}</div><div class="zs-profile-bottom"><section class="zs-panel"><h2>Profil məlumatlarını redaktə et</h2><div class="zs-avatar-edit"><span class="zs-avatar-edit-preview">${avatar}</span><label class="zs-upload zs-avatar-upload"><strong>Şəkli dəyiş</strong><small>JPG, PNG, WEBP</small><input id="zs-avatar-file" type="file" accept="image/jpeg,image/png,image/webp"></label></div><label>Ad / Nickname<input id="zs-name" maxlength="60" value="${esc(user.displayName||'')}"></label><label>Qeydiyyat Email Ünvanı<input readonly value="${esc(user.email)}"></label><div class="zs-align-end"><button data-action="profile" class="zs-action zs-save">Məlumatları yadda saxla ✓</button></div></section><section class="zs-panel zs-profile-security"><h2>Hesab təhlükəsizliyi</h2><div class="zs-security-rows"><div><span>Giriş üsulu</span><strong>${google?'Google hesabı':'E-poçt / şifrə'}</strong></div><div><span>E-poçt statusu</span>${badge(user.emailVerified?'done':'pending',user.emailVerified?'✓ Təsdiqlənib':'Təsdiqlənməyib')}</div><div><span>Hesab qorunması</span>${badge('done','Aktiv')}</div></div>${google?'':user.providerData.some(x=>x.providerId==='password')?'<label>Cari şifrə<input id="zs-current-password" type="password" autocomplete="current-password"></label><label>Yeni şifrə<input id="zs-new-password" type="password" minlength="6" autocomplete="new-password"></label><label>Yeni şifrəni təkrarla<input id="zs-confirm-password" type="password" minlength="6" autocomplete="new-password"></label><button data-action="changePassword">Şifrəni yenilə</button>':'<p>Giriş hesabınızın provayderi ilə qorunur.</p>'}</section></div>`;
if(tab==='settings')c.innerHTML=settingsHTML();
if(tab==='orders'){const fs={all:'Hamısı',done:'Tamamlanan',pending:'Gözləmədə',cancelled:'Ləğv edilən'};const q=orderSearch.trim().toLowerCase().replace(/^#/,'');const list=orders.filter(o=>(filter==='all'||o.status===filter||filter==='pending'&&o.status==='processing')&&(!q||o.name.toLowerCase().includes(q)||orderReference(o).toLowerCase().includes(q)));c.innerHTML=`<h2>Sifarişlərim</h2><div class="zs-row zs-orders-tools"><div class="zs-filters">${Object.entries(fs).map(([k,v])=>`<button data-filter="${k}" aria-pressed="${filter===k}">${v}</button>`).join('')}</div><label class="zs-order-search"><input id="zs-order-search" type="search" placeholder="Məhsul və ya #kod axtar..." value="${esc(orderSearch)}" aria-label="Sifariş axtar"></label></div>${list.map(orderCard).join('')||empty('orders',q?'Axtarışa uyğun sifariş tapılmadı':filter==='all'?'Hələ ki, heç bir sifarişiniz yoxdur':'Bu statusda sifariş yoxdur',q?'Başqa ad və ya kodla yoxlayın.':'Oyun və paketlərimizi kəşf edin.')}<p class="zs-order-noresults" hidden>Axtarışa uyğun sifariş tapılmadı.</p>`;}
if(tab==='wallet')c.innerHTML=`<section class="zs-panel zs-payment"><div class="zs-payment-head"><div><span class="zs-kicker">ZEPTO WALLET</span><h2>Balansı artır</h2><p>m10 ilə köçürün, qəbzinizi göndərin.</p></div><span class="zs-safe">Təhlükəsiz yoxlama</span></div><div class="zs-pay-step"><span class="zs-step-num">01</span><div><h3>Məbləği seçin</h3><label class="zs-amount-input"><input id="zs-topup-amount" type="number" inputmode="decimal" min="0.01" max="10000" step="0.01" placeholder="0.00" aria-label="Ödəniş məbləği"><span>AZN</span></label><div class="zs-presets">${[1,2,5,10,20,50,100].map(n=>`<button type="button" data-amount="${n}">${n} ₼</button>`).join('')}</div></div></div><div class="zs-pay-step"><span class="zs-step-num">02</span><div><h3>m10 ilə köçürmə</h3><div class="zs-m10-card"><img src="/m10-mark.svg?v=4" width="54" height="54" alt="m10"><div><small>Ödəniş ediləcək nömrə</small><strong>055 825 43 54</strong></div><button data-copy="0558254354" aria-label="Nömrəni kopyala"><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="8" y="8" width="13" height="13" rx="3"/><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3"/></svg> <span>Kopyala</span></button></div><p>Seçdiyiniz məbləği m10 tətbiqindən bu nömrəyə göndərin.</p></div></div><div class="zs-pay-step"><span class="zs-step-num">03</span><div><h3>Ödənişi təsdiqə göndərin</h3><label class="zs-upload">${ico('upload')}<strong>Qəbz şəklini seçin</strong><small>JPG, PNG, WEBP · maksimum 10 MB</small><input id="zs-receipt" type="file" accept="image/jpeg,image/png,image/webp"></label><div id="zs-receipt-card" class="zs-receipt-card" hidden><img id="zs-receipt-preview" hidden alt="Qəbz önizləməsi"><div class="zs-receipt-info"><span id="zs-receipt-name"></span><span id="zs-receipt-size" class="zs-receipt-size"></span><div class="zs-receipt-actions"><button type="button" class="zs-receipt-btn zs-receipt-change" data-action="changeReceipt">${ico('edit')} Dəyişdir</button><button type="button" class="zs-receipt-btn zs-receipt-remove" data-action="removeReceipt">${ico('trash')} Sil</button></div></div></div><p id="zs-pay-validation" class="zs-pay-validation" role="status">Davam etmək üçün məbləği daxil edin və ödəniş qəbzini yükləyin.</p><button data-action="topup" class="zs-action zs-pay-submit" disabled><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20V9M7 14l5-5 5 5M5 4h14"/></svg>Ödənişi təsdiqə göndər</button><p class="zs-pay-note">Qəbzlər adətən 5–15 dəqiqə ərzində yoxlanılıb balansa əlavə edilir.</p><p class="zs-pay-history-link"><a href="/page/hesab/#history">Balans tarixçəsinə bax →</a></p></div></div></section>`;
if(tab==='history')c.innerHTML=paymentHistoryHTML();
if(tab==='bonus')c.innerHTML=`<section class="zs-panel"><h2>Bonus sistemi necə işləyir?</h2><div class="zs-stats zs-bonus-steps"><div class="zs-bonus-step"><span class="zs-bonus-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 7h18l-1 14H4L3 7Z"/><path d="M8 9V6a4 4 0 0 1 8 0v3"/></svg></span><strong>1. Alış-veriş et</strong></div><div class="zs-bonus-step"><span class="zs-bonus-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="8" width="18" height="4" rx="1"/><path d="M5 12v9h14v-9M12 8v13M12 8H7.5A2.5 2.5 0 1 1 10 5.5L12 8ZM12 8h4.5A2.5 2.5 0 1 0 14 5.5L12 8Z"/></svg></span><strong>2. 10% xal qazan</strong></div><div class="zs-bonus-step"><span class="zs-bonus-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2.5" y="5" width="19" height="14" rx="3"/><path d="M2.5 10h19M6 15h4M15 15h3"/></svg></span><strong>3. Növbəti alışlarda xərclə</strong></div></div><p>100 xal = 1 AZN. Bonus yalnız tamamlanan sifarişin əsas balansla ödənilən hissəsinə hesablanır. Xalları alış zamanı istifadə edin.</p></section><section class="zs-panel"><h2>Bonus tarixçəsi</h2>${state.ledger.filter(x=>x.bonus).map((x,i)=>`<div class="zs-info zs-bonus-extra"${i>=5&&!bonusHistoryExpanded?' hidden':''}><div>${esc(x.type)}<p>${esc(date(x.created))}</p></div><strong class="zs-bonus-amount ${x.bonus<0?'is-negative':'is-positive'}">${x.bonus>0?'+':''}${x.bonus} xal (${az(x.bonus)})</strong></div>`).join('')||empty('bonus','Hələ ki, bonus əməliyyatınız yoxdur','İlk alışınızdan bonus qazanın.',false)}${state.ledger.filter(x=>x.bonus).length>5?`<div class="zs-history-actions"><button type="button" data-bonus-toggle aria-expanded="${bonusHistoryExpanded}"><span>${bonusHistoryExpanded?'Daha az göstər':'Daha çox göstər'}</span></button></div>`:''}</section>`;
if(tab==='favorites'){const keys=(p.favorites||[]).filter(k=>catalogue[k]);c.innerHTML=`<div class="zs-row"><h2>Seçilmişlər <small>${keys.length} məhsul</small></h2>${keys.length?'<button class="zs-fav-clear" data-action="clearFavorites">Hamısını sil</button>':''}</div>${keys.length?`<div class="zs-fav-grid">${keys.map(k=>`<article class="zs-panel zs-fav-card">${productImageSrc(k)&&productImageSrc(k)!=='/logo.png'?`<img class="zs-fav-img" src="${productImageSrc(k)}" alt="">`:favoritePackageIcon(k)}<button class="zs-heart active is-active" aria-pressed="true" data-favorite="${esc(k)}" aria-label="Seçilmişlərdən çıxar">${heart}</button><h3>${esc(catalogue[k].name)}</h3><strong>${az(catalogue[k].price)}</strong><button class="zs-action" data-buy="${esc(k)}">İndi Al</button></article>`).join('')}</div>`:empty('favorites','Hələ ki, seçilmiş məhsulunuz yoxdur','Bəyəndiyiniz məhsulları seçilmişlərə əlavə edin.')}`;}
if(tab==='notifications'){const items=[...state.topups.filter(()=>p.prefs?.payment!==false).map(x=>({id:x.id+':'+x.status,title:payStatus(x.status),body:`m10 ilə ${az(x.amount)} balans artımı sorğunuz.`,status:x.status,created:x.created,kind:'wallet'})),...orders.filter(()=>p.prefs?.order!==false).map(x=>({id:x.id+':'+x.status,title:status(x.status),body:x.name,status:x.status,created:x.created,kind:'orders'}))].sort((a,b)=>b.created-a.created);const seen=state.profile.seen||[];const visibleItems=items.filter(x=>!notificationsUnreadOnly||!seen.includes(x.id));const shownItems=notificationsExpanded?visibleItems:visibleItems.slice(0,8);c.innerHTML=`<div class="zs-row zs-notif-head"><h2>Bildirişlər</h2><span class="zs-notif-actions"><button data-notif-unread aria-pressed="${notificationsUnreadOnly}">Yalnız oxunmamışlar</button><button data-action="readAll">Hamısını oxunmuş et</button></span></div>${shownItems.map(x=>`<button class="zs-panel zs-notification" data-read="${esc(x.id)}" data-notif-kind="${esc(x.kind||'')}"><span class="zs-notify-icon zs-${esc(x.status)}">${x.status==='rejected'?'✕':ico(['pending','processing'].includes(x.status)?'clock':x.status==='done'?'wallet':'notifications')}</span><span><strong>${esc(x.title)}</strong><span>${esc(x.body)}</span><small>${esc(date(x.created))}</small></span>${seen.includes(x.id)?'':'<i class="zs-unread"></i>'}</button>`).join('')||empty('notifications',notificationsUnreadOnly?'Oxunmamış bildiriş yoxdur':'Hələ ki, yeni bildirişiniz yoxdur',notificationsUnreadOnly?'Hamısı düyməsi ilə bütün bildirişlərə baxın.':'Sifariş və ödəniş yenilikləri burada görünəcək.',false)}${visibleItems.length>8?`<div class="zs-history-actions"><button type="button" data-notif-toggle aria-expanded="${notificationsExpanded}"><span>${notificationsExpanded?'Daha az göstər':'Daha çox göstər'}</span></button></div>`:''}`;}
if(tab==='support')c.innerHTML=`
<div class="zsp-support">

    <div class="zsp-heading">
        <div class="zsp-heading-icon">
            ${ico('support')}
        </div>
        <div class="zsp-heading-text">
            <h2>Dəstək xidməti</h2>
            <p>Sual, problem və ya istəkləriniz üçün bizimlə əlaqə saxlayın.</p>
        </div>
        <span class="zsp-online">
            <i></i>Dəstək aktivdir
        </span>
    </div>

    <div class="zsp-contact-grid">

        <section class="zsp-contact zsp-telegram">
            <div class="zsp-contact-content">
                <div class="zsp-social-icon">
                    <svg viewBox="0 0 24 24" fill="currentColor">
                        <path d="M21.7 3.3 2.9 10.5c-1.3.5-1.3 1.2-.2 1.6l4.8 1.5 1.8 5.6c.2.6.1.8.7.8.5 0 .8-.2 1-.5l2.4-2.3 5 3.7c.9.5 1.5.2 1.7-.9l3.2-15.2c.3-1.3-.5-1.9-1.6-1.5ZM9.1 13.3 19 7.1c.5-.3.9-.1.5.2l-8.2 7.4-.3 3.4-1.9-4.8Z"/>
                    </svg>
                </div>
                <div>
                    <h3>Telegram Dəstək</h3>
                    <strong>@zeptoshopaz</strong>
                    <p>Sürətli və rahat canlı yazışma üçün Telegram-da bizimlə əlaqə saxlayın.</p>
                </div>
            </div>
            <a class="zsp-button" href="https://t.me/zeptoshopaz" target="_blank" rel="noopener noreferrer">
                Telegram-da yaz →
            </a>
        </section>

        <section class="zsp-contact zsp-whatsapp">
            <div class="zsp-contact-content">
                <div class="zsp-social-icon">
                    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
<path d="M12 1a11 11 0 0 0-9.5 16.55L1 23l5.6-1.47A11 11 0 1 0 12 1Zm0 2.2a8.8 8.8 0 1 1-4.65 16.27l-.4-.24-2.85.75.76-2.77-.26-.42A8.8 8.8 0 0 1 12 3.2Z"/>
<path d="M8.2 6.5c-.5 0-1.1.3-1.4.8-.7 1-.6 2.3.1 3.6 1.4 2.7 4 5.2 6.9 6.2 1.3.5 2.7.5 3.6-.5.4-.5.7-1.3.5-1.6-.1-.2-2.7-1.6-3-1.6-.3 0-.5.2-.8.7l-.6.7c-.2.2-.5.1-.8 0-1.8-.8-3.4-2.3-4.2-4-.1-.3-.1-.5.1-.7l.8-.9c.2-.3.2-.5.1-.8l-.9-1.6c-.1-.2-.2-.3-.4-.3Z"/>
</svg>
                </div>
                <div>
                    <h3>WhatsApp Dəstək</h3>
                    <strong>+994 55 825 43 54</strong>
                    <p>Sürətli dəstək xətti ilə suallarınıza operativ cavab alın.</p>
                </div>
            </div>
            <a class="zsp-button" href="https://wa.me/994558254354" target="_blank" rel="noopener noreferrer">
                WhatsApp-da yaz →
            </a>
        </section>

    </div>

    <section class="zsp-form" id="support-form">

        <div class="zsp-form-header">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round">
                <rect x="2" y="4" width="20" height="16" rx="3"/>
                <path d="m2 6 10 8L22 6"/>
            </svg>
            <div>
                <h2>Birbaşa müraciət göndər</h2>
                <p>Dəstək komandamıza birbaşa müraciət edin.</p>
            </div>
        </div>

        <div class="zsp-form-grid">
            <label>
                <span>Mövzu seçin</span>
                <select id="zs-topic">
                    <option value="">Seçin</option>
                    ${['Ödəniş / Balans artımı','Sifariş problemi','Texniki dəstək','Digər'].map(x=>`<option>${x}</option>`).join('')}
                </select>
            </label>

            <label>
                <span>Telefon nömrəsi</span>
                <div class="zsp-phone">
    <span class="zsp-phone-prefix">+994</span>
    <input id="zs-support-order"
           type="tel"
           inputmode="numeric"
           autocomplete="tel-national"
           maxlength="20"
           placeholder="XX XXX XX XX"
           required>
</div>
            </label>
        </div>

        <label class="zsp-message">
            <span>Mesajınız</span>
            <textarea id="zs-support-text" maxlength="1000" rows="4" placeholder="Probleminizi, sualınızı və ya təklifinizi ətraflı şəkildə yazın..."></textarea>
        </label>

        <button class="zs-action zsp-button zsp-submit" data-action="support" disabled>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="m22 2-7 20-4-9-9-4 20-7ZM22 2 11 13"/>
            </svg>
            Müraciəti göndər
        </button>

    </section>

</div>`;if(tab==='support')maybePrefillSupport();if(tab==='history')applyHistoryFilter();}
function settingsHTML(){
    const icon=(paths)=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;

    const shield=icon('<path d="m12 3 8 3v6c0 5-8 9-8 9s-8-4-8-9V6l8-3Z"/><path d="m9 12 2 2 4-4"/>');

    const mail=icon('<rect x="3" y="5" width="18" height="14" rx="3"/><path d="m3 7 9 6 9-6"/>');

    const lock=icon('<rect x="4" y="10" width="16" height="11" rx="3"/><path d="M8 10V6a4 4 0 0 1 8 0v4"/>');

    const bell=icon('<path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"/>');

    const packageIcon=icon('<path d="m3 7 9-5 9 5v10l-9 5-9-5V7Z"/><path d="m3 7 9 5 9-5M12 12v10"/>');

    const warning=icon('<path d="m12 3 10 18H2L12 3Z"/><path d="M12 9v5m0 3h.01"/>');

    const trash=icon('<path d="M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7"/>');

    const google=user.providerData.some(x=>x.providerId==='google.com');

    return `
    <div class="zst-settings">

        <div class="zst-heading">
            <span class="zst-icon">${ico('settings')}</span>
            <div>
                <h2>Parametrlər</h2>
                <p>Hesabınızı və bildiriş seçimlərinizi idarə edin.</p>
            </div>
        </div>

        <section class="zst-panel">
            <div class="zst-panel-title">
                ${shield}<h2>Təhlükəsizlik</h2>
            </div>

            <div class="zst-row">
                <span class="zst-icon">${mail}</span>
                <div class="zst-text">
                    <strong>E-poçt statusu</strong>
                    <small>${user.emailVerified?'E-poçt ünvanınız təsdiqlənib.':'E-poçt ünvanınızı təsdiqləyin.'}</small>
                </div>
                ${user.emailVerified
                    ?badge('done','✓ Təsdiqlənib')
                    :'<button data-action="verify">Təsdiq linki göndər</button>'}
            </div>

            <div class="zst-row">
                <span class="zst-icon">${lock}</span>
                <div class="zst-text">
                    <strong>Giriş təhlükəsizliyi</strong>
                    <small>${google?'Hesabınız Google ilə qorunur.':'Hesabınız şifrə ilə qorunur.'}</small>
                </div>
                ${google
                    ?`<span class="zst-protected">${shield}</span>`
                    :'<button data-action="reset">Şifrəni yenilə</button>'}
            </div>
        </section>

        <section class="zst-panel">
            <div class="zst-panel-title">
                ${bell}<h2>Bildiriş tənzimləmələri</h2>
            </div>

            ${[
                ['order','Sifariş statusu','Sifarişlərinizdəki dəyişikliklər',packageIcon],
                ['payment','Balans artımı','Ödənişlərin təsdiqlənməsi',ico('wallet')]
            ].map(([k,title,desc,symbol])=>`
                <label class="zst-row zst-preference">
                    <span class="zst-icon">${symbol}</span>
                    <span class="zst-text">
                        <strong>${title}</strong>
                        <small>${desc}</small>
                    </span>
                    <input class="zs-toggle zst-toggle"
                        type="checkbox"
                        role="switch"
                        aria-label="${title}"
                        data-pref="${k}"
                        ${state.profile.prefs?.[k]!==false?'checked':''}>
                </label>
            `).join('')}
        </section>

        <section class="zst-panel zst-danger">
            <div class="zst-panel-title">
                ${warning}<h2>Təhlükəli əməliyyatlar</h2>
            </div>

            <h3>Hesabı sil</h3>

            <p>Gözləyən sifariş, ödəniş sorğusu və ya əsas balans varsa hesab silinmir. Bonus və seçilmişlər itirilir. Satış qeydləri saxlanılır.</p>

            <button class="zst-delete" data-action="delete">
                ${trash}
                Hesabı həmişəlik sil
            </button>
        </section>

    </div>`;
}
function parseStockLines(raw){const lines=String(raw||'').replace(/^\uFEFF/,'').split(/\r?\n/);const items=[],seen=new Set();let skipped=0,duplicates=0;const strip=s=>String(s||'').trim().replace(/^["'`\s]+|["'`\s]+$/g,'');for(const rawLine of lines){const line=rawLine.trim();if(!line||line.startsWith('#'))continue;const m=line.match(/^["'`<(\[]*\s*([A-Za-z0-9._%+\-']+@[A-Za-z0-9.\-]+\.[A-Za-z]{2,})\s*["'`>)\]]*\s*[:\|;\t,\s]\s*(.+)$/);let login='',password='',label='';if(m){login=m[1];password=strip(m[2].replace(/^["'`<(\[]+/,''));const lm=password.match(/^(.+)[:\|;]([^:\|;]+)$/);if(lm&&!/\s/.test(lm[1])&&(/[\s]/.test(lm[2])||/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(lm[2]))){password=strip(lm[1]);label=strip(lm[2]);}}login=strip(login);password=strip(password);if(!login||!password){skipped++;continue;}if(login.length>300||password.length>300){skipped++;continue;}const fp=login.toLowerCase();if(seen.has(fp)){duplicates++;continue;}seen.add(fp);items.push({login,password});}return {items,skipped,duplicates};}async function importStockChunk(call,key,chunk){try{const r=await call('stockImport',{key,items:chunk});return {added:r.added||0,duplicates:r.duplicates||0,rejected:0};}catch(err){if(chunk.length>1&&/formati|format/i.test(String(err&&err.message||''))){const mid=Math.ceil(chunk.length/2);const a=await importStockChunk(call,key,chunk.slice(0,mid));const b=await importStockChunk(call,key,chunk.slice(mid));return {added:a.added+b.added,duplicates:a.duplicates+b.duplicates,rejected:a.rejected+b.rejected};}return {added:0,duplicates:0,rejected:chunk.length};}}function stockPanel(d){const rows=Array.isArray(d.stock)?d.stock:[];return `<section class="zs-panel zs-stock"><h2>Kütləvi stok əlavə et</h2><p>Yalnız satışa icazəniz olan PUBG hesablarını əlavə edin. Format: <b>epoçt:şifrə</b> — hər sətirdə bir hesab; <b>:</b> <b>|</b> <b>;</b> tab, vergül və boşluq ayırıcı kimi qəbul olunur. Üçüncü hissə <b>epoçt:şifrə:hesab adı</b> kimidirsə, hesab adı atılır — alıcıya yalnız epoçt və şifrə verilir.</p><label>Kateqoriya<select id="zs-stock-category"><option>PUBG Mobile</option></select></label><label>Məhsul<select id="zs-stock-product">${rows.map(x=>`<option value="${esc(x.id)}">${esc(x.name)} (${az(catalogue[x.id]?.price)})</option>`).join('')}</select></label><label class="zs-equal"><input type="checkbox" id="zs-stock-equal"> Bütün paketlərə bərabər paylaşdır (hər paketə təxminən eyni say)</label><label>Hesab siyahısı<textarea id="zs-stock-text" rows="8" autocomplete="off" spellcheck="false" placeholder="epoçt@example.com:şifrə" oninput="this.closest('.zs-stock').querySelector('#zs-stock-count').textContent=(this.value.split(/\\r?\\n/).filter(x=>x.trim()).length)+' sətir'"></textarea></label><label>TXT / CSV faylı<input id="zs-stock-file" type="file" accept=".txt,.csv,text/plain,text/csv"></label><p id="zs-stock-count">0 sətir</p><button class="zs-action" data-action="stockImport" ${rows.length?'':'disabled'}>Bütün hesabları stoka əlavə et</button><p id="zs-stock-result" role="status"></p><h2>Stok vəziyyəti</h2>${rows.map(x=>`<div class="zs-row zs-stock-row"><strong>${esc(x.name)}</strong><span class="zs-done">${x.available} ədəd</span><span>Satılıb: ${x.sold}</span></div>`).join('')}</section>`;}
let adminOrderScrolled=false;
function renderAdmin(){if(!state.admin){root.innerHTML='<h1>Admin panel</h1><p>Giriş icazəniz yoxdur.</p>';return;}const d=state.adminData||{orders:[],topups:[]};root.innerHTML=`<h1>İdarəetmə paneli</h1><p id="zs-notice" role="status"></p><button data-refresh>Yenilə</button> <button data-action="permission">Brauzer bildirişlərinə icazə ver</button><section class="zs-panel zs-customer-search">
    <h2>Müştəri axtarışı</h2>
    <p>5 rəqəmli UID ilə müştəri məlumatlarını tapın.</p>
    <div class="zs-uid-search-row">
        <input id="zs-search-uid" inputmode="numeric"
        maxlength="5" placeholder="UID daxil edin"
        autocomplete="off">
        <button class="zs-action"
        data-action="adminUserSearch">Axtar</button>
    </div>
    <div id="zs-customer-result" aria-live="polite"></div>
</section>${stockPanel(d)}<section class="zs-panel zs-delivery-modes"><h2>Digər satış növləri</h2><div class="zs-delivery-mode"><strong>Steam</strong><span>Sifariş qəbul olunur — oyun adları ilə əl ilə təhvil.</span></div><div class="zs-delivery-mode"><strong>PUBG Premium Config</strong><span>Ödənişdən sonra avtomatik fayl yükləmə.</span></div></section><h2>Gözləyən sifarişlər (${d.orders.length})</h2>${d.orders.map(o=>{const kind=String(o.key).split(':')[0];const isUc=kind==='uc';return `<section class="zs-panel" data-order="${esc(o.id)}"><h2>${esc(o.name)} · ${az(o.price)}</h2><p>İstinad: #${esc(shortOrderReference(o))} · ${esc(o.id)}</p>${o.public_uid?`<p>UID: ${esc(o.public_uid)}</p>`:''}${o.target?`<p>${kind==='steam'?'Oyunlar':kind==='uc'?'Oyun UID':'Alıcı qeydi'}: ${esc(o.target)}</p>`:''}${o.gift?`<p>Kampaniya hədiyyəsi: ${esc(o.gift)} — təhvil qeydində məlumatı yazın.</p>`:''}${isUc?'':`<label>${kind==='steam'?'Steam hesabının giriş adı':'Gmail / giriş'}<input name="login" autocomplete="off"></label><label>Şifrə<input name="password" type="password" autocomplete="new-password"></label>`}<label>Təhvil qeydi<textarea name="note"></textarea></label><button class="zs-action" data-action="deliver">Təsdiqlə və təhvil ver</button> <button class="zs-danger" data-action="cancel">Ləğv et və geri ödə</button></section>`;}).join('')}<h2>Balans sorğuları (${d.topups.length})</h2>${d.topups.map(o=>`<section class="zs-panel" data-topup="${esc(o.id)}"><p>${az(o.amount)} · UID: ${esc(o.uid)}</p><p>Sorğu ID: ${esc(o.id)}</p><button data-action="receipt">Qəbzə bax</button> <button data-action="approveTopup">Ödənişi yoxladım, təsdiqlə</button> <button data-action="rejectTopup">Rədd et</button></section>`).join('')}`;if(!adminOrderScrolled&&location.hash.startsWith('#order-')){const id=location.hash.slice(7);const card=[...root.querySelectorAll('[data-order]')].find(x=>x.dataset.order===id);if(card){adminOrderScrolled=true;requestAnimationFrame(()=>card.scrollIntoView({block:'center',behavior:'smooth'}));}}}
async function refresh(force=true){if(isPreviewDemo()){if(state&&!force)return;state=previewDemoState();if(root)render();return;}if(!user||loading)return;loading=true;if(force)document.dispatchEvent(new Event('zepto:progress-start'));const session=user.uid,favRevision=favoriteRevision;try{const adminRequest=root?.dataset.page==='admin'?call('adminState').then(value=>({value}),error=>({error})):null;const next=await call('state');if(user?.uid!==session)return;if(state?.orders&&Array.isArray(next.orders)){for(const o of next.orders){const prev=state.orders.find(x=>x.id===o.id);if(prev&&prev.status!==o.status){if(o.status==='done')toast('Sifariş təsdiqləndi: '+(o.name||''));else if(o.status==='cancelled')toast('Sifariş ləğv edildi: '+(o.name||''));}}}if(adminRequest&&next.admin){const result=await adminRequest;if(user?.uid!==session)return;if(result.error)throw result.error;next.adminData=result.value;const ids=next.adminData.orders.map(o=>o.id);if(previousPending&&ids.some(id=>!previousPending.includes(id))&&globalThis.Notification?.permission==='granted')new Notification('Zepto Shop — Yeni sifariş');previousPending=ids;}if(favRevision!==favoriteRevision&&state?.profile)next.profile.favorites=[...(state.profile.favorites||[])];if(favoritePending.size){const keys=new Set(next.profile.favorites||[]);for(const [key,op] of favoritePending)op.enabled?keys.add(key):keys.delete(key);next.profile.favorites=[...keys];}const changed=JSON.stringify(state)!==JSON.stringify(next);state=next;try{localStorage.setItem('zs-state-cache',JSON.stringify({uid:session,at:Date.now(),profile:{balance:next.profile.balance,bonus:next.profile.bonus}}))}catch{}document.dispatchEvent(new CustomEvent('zepto:wallet',{detail:{uid:session,balance:next.profile.balance,bonus:next.profile.bonus,avatar:null}}));if(root&&(force||changed||(!force&&tab==='wallet'&&root.dataset.page!=='admin'))){if(!force&&root.dataset.page!=='admin'&&tab==='wallet'&&updateWalletLive()){}else if(!(!force&&[...root.querySelectorAll('input,textarea')].some(el=>el.type==='file'?el.files.length:el===document.activeElement||(root.dataset.page==='admin'||tab==='wallet')&&el.value)))render();}decorate();}catch(e){if(!state&&root&&user){root.innerHTML='<div class="zs-panel zs-empty-state"><h3>Məlumatları yükləmək mümkün olmadı</h3><p>İnternet bağlantınızı yoxlayıb yenidən cəhd edin.</p><button class="zs-action" data-refresh>Yenidən cəhd et</button></div>';}notify(msg(e));}finally{loading=false;if(force)document.dispatchEvent(new Event('zepto:progress-stop'));}}
function decorateCards(){
 document.querySelectorAll('.card.package-link,.card.steam-quick-card').forEach(card=>{
  if(card.closest('.zs-shop')||card.classList.contains('product-detail'))return;
  const params=new URLSearchParams(card.dataset.zeptoRoute||card.querySelector('.steam-detail-link')?.getAttribute('data-zepto-route')||'');
  const name=card.querySelector('.card-tier')?.textContent.trim();
  const key=params.has('game')&&params.has('package')?params.get('game')+':'+params.get('package'):Object.keys(catalogue).find(k=>catalogue[k].name===name&&['pubg','steam','config'].includes(catalogue[k].kind));
  if(!key||!catalogue[key])return;
  let host=card;
  if(card.tagName==='A'){
   if(!card.parentElement.classList.contains('zs-card-fav-wrap')){const wrap=document.createElement('div');wrap.className='zs-card-fav-wrap';card.before(wrap);wrap.append(card);}
   host=card.parentElement;
  }
  host.classList.add('zs-card-fav-host');
  let btn=host.querySelector(':scope > .zs-card-fav');
  if(!btn){btn=document.createElement('button');btn.type='button';btn.className='zs-fav zs-card-fav';btn.dataset.favorite=key;btn.innerHTML=heart;host.append(btn);}
  paintFavorite(btn,favoriteOn(key));
 });
}
function decorate(){decorateCards();document.querySelectorAll('[data-buy]').forEach(b=>{if(b.closest('.zs-shop,.zs-buy-dialog'))return;const k=b.dataset.buy;if(b.closest('.pd-buy-card')){const f=b.closest('.pd-buy-card').querySelector('button[data-favorite]');if(f)paintFavorite(f,favoriteOn(k));return;}const p=catalogue[k];if(!p)return;let r=b.nextElementSibling;if(!r?.matches('.zs-product-extras')){r=document.createElement('span');r.className='zs-product-extras';b.after(r);}if(r.dataset.key!==k){r.dataset.key=k;r.innerHTML=`<span class="zs-reward">+${Math.floor(p.price/10)} xal (${az(Math.floor(p.price/10))}) bonus</span><button type="button" class="zs-fav" data-favorite="${esc(k)}" aria-label="Seçilmişlərə əlavə et">${heart}</button>`;}const f=r.querySelector('button');paintFavorite(f,favoriteOn(k));});}
let purchase;async function buy(k){if(!catalogue[k]){try{catalogue=await(await fetch('/catalog.json?v=20261217ff1')).json();}catch{}}const p=catalogue[k];if(!p)return;if(!user){openAuth('login');return;}if(!user.emailVerified){alert('Əvvəlcə şəxsi kabinetdə e-poçtunuzu təsdiqləyin.');location.assign('/page/hesab/');return;}let cachedState=null;if(!state){try{const c=JSON.parse(localStorage.getItem('zs-state-cache')||'null');if(c&&c.uid===user.uid&&c.profile&&Date.now()-c.at<604800000)cachedState={profile:c.profile};}catch{}}if(!state&&!cachedState){let tries=0,waits=0;while(!state&&tries<3&&waits<200){if(loading){waits++;await new Promise(r=>setTimeout(r,150));continue;}tries++;await refresh();}}if(!state&&!cachedState){alert('Balans məlumatları hazır deyil. Şəxsi kabinetdən yenidən yoxlayın.');return;}const viewProfile=()=>(state||cachedState).profile;purchase?.remove();const d=document.createElement('dialog');purchase=d;d.className='zs-buy-dialog zc-checkout';const requestId=uid();d.innerHTML=`<div class="zc-header">
    <div class="zc-icon">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7">
            <rect x="4" y="7" width="16" height="14" rx="3"/>
            <path d="M9 8V6a3 3 0 0 1 6 0v2"/>
        </svg>
    </div>
    <div class="zc-heading">
        <h2>Sifarişi tamamla</h2>
        <small>Sifariş məlumatları</small>
    </div>
    <button type="button" id="zs-close-buy" aria-label="Bağla">×</button>
</div>
<div class="zc-product">
    <img src="${productImageSrc(k)}" alt="">
    <div class="zc-product-info">
        <strong>${esc(p.name)}</strong>
        <small>Rəqəmsal məhsul</small>
        ${['config','pubg'].includes(k.split(':')[0])?'<span class="zc-auto">Avtomatik təhvil</span>':''}
    </div>
    <strong class="zc-product-price">${az(p.price)}</strong>
</div>
${p.gift?`<div class="zc-gift">Hədiyyə: ${esc(p.gift)}</div>`:''}
<div class="zc-wallet">
    <div class="zc-wallet-row">
        <span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><rect x="3" y="5" width="18" height="15" rx="3"/><path d="M16 11h5v5h-5a2.5 2.5 0 0 1 0-5Z"/></svg>Əsas balans</span>
        <strong>${az(viewProfile().balance)}</strong>
    </div>
    <div class="zc-wallet-row">
        <span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><rect x="3" y="8" width="18" height="4" rx="1"/><path d="M5 12v9h14v-9M12 8v13M12 8C4 8 6 0 12 8c6-8 8 0 0 0Z"/></svg>Bonus balansı</span>
        <strong>${az(viewProfile().bonus)}</strong>
    </div>
</div>
${['uc','steam','tiktok'].includes(p.kind)?`<label class="zc-target">${p.kind==='uc'?'Oyunçu ID-si':p.kind==='steam'?'İstədiyiniz oyunların adları':'TikTok istifadəçi adı'}<input id="zs-target" maxlength="200" required autocomplete="off"></label>`:''}
<label class="zc-bonus">
    <input type="checkbox" id="zs-use-bonus">
    <span>Bonus balansından istifadə et</span>
</label>
<div id="zs-pay-summary"></div>
<p role="status" class="zc-status" aria-live="polite"></p>
<button class="zs-action" id="zs-confirm-buy">
    <svg style="animation:none" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="5" width="18" height="15" rx="3"/><path d="M16 11h5v5h-5a2.5 2.5 0 0 1 0-5Z"/></svg>
    <span>Ödəniş et — ${az(p.price)}</span>
</button>
<div class="zc-secure">
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="m12 3 8 3v6c0 5-8 9-8 9s-8-4-8-9V6Z"/><path d="m8 12 3 3 5-6"/></svg>
    Təhlükəsiz ödəniş
</div>`;document.body.append(d);d.addEventListener('close',()=>clearTimeout(d.redirectTimer));const update=()=>{const bonus=d.querySelector('#zs-use-bonus').checked?Math.min(viewProfile().bonus,p.price):0;d.querySelector('#zs-pay-summary').innerHTML=`<div class="zc-reward"><span>Qazanacağınız bonus</span><strong>+${Math.floor((p.price-bonus)/10)} xal</strong></div><div class="zc-total"><strong>Balansdan çıxılacaq</strong><strong>${az(p.price-bonus)}</strong></div>${bonus?`<small class="zc-used-bonus">Bonusdan istifadə: ${az(bonus)}</small>`:''}`;};update();if(cachedState&&(async()=>{let w=0;while(loading&&w<200){w++;await new Promise(r=>setTimeout(r,150));}await refresh();if(d.isConnected&&state?.profile){const bs=d.querySelectorAll('.zc-wallet-row strong');if(bs[0])bs[0].textContent=az(viewProfile().balance);if(bs[1])bs[1].textContent=az(viewProfile().bonus);update();}})());d.querySelector('#zs-use-bonus').onchange=update;d.querySelector('#zs-close-buy').onclick=()=>{clearTimeout(d.redirectTimer);d.close();};d.querySelector('#zs-confirm-buy').onclick=async e=>{e.target.disabled=true;try{const purchaseResult=await call('buy',{key:k,expected:p.price,requestId,useBonus:d.querySelector('#zs-use-bonus').checked,target:d.querySelector('#zs-target')?.value||''});d.querySelector('[role=status]').textContent=purchaseResult.delivered?'Ödəniş tamamlandı. Məhsul Sifarişlərim bölməsində hazırdır.':'Sifarişiniz qəbul edildi və təsdiqlənir.';d.querySelector('#zs-close-buy').textContent='×';d.querySelector('#zs-close-buy').onclick=()=>{clearTimeout(d.redirectTimer);location.assign('/page/hesab/#orders');};d.redirectTimer=setTimeout(()=>{if(d.isConnected)location.assign('/page/hesab/#orders');},2000);await refresh();}catch(err){d.querySelector('[role=status]').textContent=msg(err);e.target.disabled=false;}};d.showModal();}
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&historyDetailId){historyDetailId=null;render();}});
document.addEventListener('click',async e=>{const b=e.target.closest('[data-buy],[data-favorite],[data-history-open],.zs-hsupport,.zs-hcopy,#zs-shop button');if(!b)return;if(b.dataset.buy){e.preventDefault();e.stopImmediatePropagation();buy(b.dataset.buy);return;}if(b.dataset.favorite){e.preventDefault();e.stopImmediatePropagation();await toggleFavorite(b);return;}if(!root?.contains(b))return;if(b.classList&&b.classList.contains('zs-hsupport')){e.stopPropagation();return;}if(b.classList&&b.classList.contains('zs-hcopy'))e.stopPropagation();if(b.hasAttribute('data-history-toggle')){togglePaymentHistory(b);return;}if(b.hasAttribute('data-history-details')){const card=b.closest('.zs-hcard');const det=card?card.querySelector('.zs-hcard__details'):null;if(det){const open=det.hidden;det.hidden=!open;b.setAttribute('aria-expanded',String(open));card.classList.toggle('is-open',open);const lbl=b.querySelector('span');if(lbl)lbl.textContent=open?'Gizlət':'Ətraflı';}return;}if(b.hasAttribute('data-history-back')){historyDetailId=null;render();return;}const histHead=b.closest('[data-history-open]');if(histHead){const card=histHead.closest('.zs-hcard');if(card){historyDetailId=card.dataset.id;render();}return;}if(b.hasAttribute('data-bonus-toggle')){bonusHistoryExpanded=!bonusHistoryExpanded;b.closest('.zs-panel').querySelectorAll('.zs-bonus-extra').forEach(row=>row.hidden=!bonusHistoryExpanded);b.setAttribute('aria-expanded',String(bonusHistoryExpanded));const sp=b.querySelector('span');if(sp)sp.textContent=bonusHistoryExpanded?'Daha az göstər':'Daha çox göstər';return;}if(b.hasAttribute('data-notif-toggle')){notificationsExpanded=!notificationsExpanded;render();return;}if(b.hasAttribute('data-notif-unread')){notificationsUnreadOnly=!notificationsUnreadOnly;render();return;}if(b.hasAttribute('data-login')){openAuth('login');return;}if(b.hasAttribute('data-refresh')){await refresh();return;}if(b.dataset.amount){const input=root.querySelector('#zs-topup-amount');if(input){input.value=b.dataset.amount;topupRequestId=null;root.querySelectorAll('[data-amount]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));validateTopup();}return;}if(b.dataset.tab){tab=b.dataset.tab;history.replaceState(null,'','#'+tab);render();return;}if(b.hasAttribute('data-copy')){await copyFeedback(b);return;}if(b.dataset.histFilter){historyFilter=b.dataset.histFilter;document.querySelectorAll('[data-hist-filter]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));applyHistoryFilter();return;}if(b.dataset.filter){filter=b.dataset.filter;render();return;}if(b.dataset.detail){const o=state.orders.find(x=>x.id===b.dataset.detail);if(o)details(o);return;}if(b.dataset.read){const nk=b.dataset.notifKind;try{await call('readNotifications',{ids:[b.dataset.read]});await refresh();if(nk==='orders'||nk==='wallet')location.hash=nk;}catch(e){notify(msg(e));}return;}if(b.hasAttribute('data-eye')){const i=b.parentElement.querySelector('input');i.type=i.type==='password'?'text':'password';b.textContent=i.type==='text'?'Gizlət':'Göstər';return;}const a=b.dataset.action;if(!a)return;b.disabled=true;try{if(a==='adminUserSearch'){
    const code=root.querySelector('#zs-search-uid').value.trim();
    const result=root.querySelector('#zs-customer-result');

    if(!/^[1-9][0-9]{4}$/.test(code)){
        result.textContent='5 reqemli UID daxil edin.';
        return;
    }

    result.textContent='Axtarilir...';

    try{
        const r=await call('adminUserSearch',{uid:code});

        if(!r.found){
            result.textContent='Musteri tapilmadi.';
            return;
        }

        const c=r.customer;

        result.innerHTML=`
        <div class="zs-customer-info">
            <h3>${esc(c.name)}</h3>
            <span class="zs-public-uid">UID: ${esc(c.public_uid)}</span>
            <p>${esc(c.email)}</p>
            <p>Hesab: ${c.deleting?'Silinib':'Aktiv'}</p>
            <div class="zs-customer-grid">
                <div><small>Esas balans</small><strong>${az(c.balance)}</strong></div>
                <div><small>Bonus balans</small><strong>${c.bonus} xal</strong></div>
                <div><small>Sifaris sayi</small><strong>${r.stats.order_count}</strong></div>
                <div><small>Umumi alis meblegi</small><strong>${az(r.stats.total_spent)}</strong></div>
            </div>
            <h3>Sifaris tarixcesi</h3>
            ${r.orders.map(o=>`
                <div class="zs-customer-history">
                    <strong>${esc(o.name)}</strong>
                    <span>${az(o.amount)} | ${esc(status(o.status==='completed'?'done':o.status))}</span>
                </div>
            `).join('')||'<p>Sifaris yoxdur.</p>'}
            <h3>Odenis tarixcesi</h3>
            ${r.payments.map(p=>`
                <div class="zs-customer-history">
                    <strong>${az(p.amount)}</strong>
                    <span>${esc(payStatus(p.status==='approved'?'done':p.status==='rejected'?'cancelled':p.status))}</span>
                </div>
            `).join('')||'<p>Odenis yoxdur.</p>'}
            <div class="zs-customer-balance-add">
                <h3>Balans artır</h3>
                <div class="zs-balance-add-row">
                    <label class="zs-balance-add-field"><small>Məbləğ (AZN)</small><input id="zs-admin-add-amount" type="number" inputmode="decimal" min="0.01" max="10000" step="0.01" placeholder="0.00" autocomplete="off"></label>
                    <label class="zs-balance-add-field"><small>Qeyd (istəyə bağlı)</small><input id="zs-admin-add-note" type="text" maxlength="120" placeholder="Məsələn: köçürmə, promo" autocomplete="off"></label>
                    <button type="button" class="zs-action zs-balance-add-btn" data-action="adminBalanceAdd" data-uid="${esc(c.public_uid)}">Balansı artır</button>
                </div>
                <p class="zs-balance-add-hint">Məbləğ birbaşa müştərinin əsas balansına əlavə olunur və əməliyyat tarixçəsində görünür.</p>
            </div>
        </div>`;
    }catch(err){
        result.textContent='Axtaris zamani xeta bas verdi.';
    }
}else if(a==='adminBalanceAdd'){
    const box=b.closest('.zs-customer-info');
    const amountEl=box?.querySelector('#zs-admin-add-amount');
    const noteEl=box?.querySelector('#zs-admin-add-note');
    const v=Number(amountEl?.value);
    if(!box||!amountEl||!Number.isFinite(v)||v<0.01||v>10000||Math.abs(v*100-Math.round(v*100))>=1e-6)throw Error('0.01–10000 AZN aralığında dəqiq məbləğ daxil edin.');
    const q=Math.round(v*100);
    if(!confirm(az(q)+' — '+b.dataset.uid+' UID-li müştərinin balansına əlavə olunacaq. Təsdiqləyirsiniz?'))return;
    const addResult=await call('adminBalanceAdd',{uid:b.dataset.uid,amount:q,note:noteEl.value.trim()});
    const balBox=box.querySelector('.zs-customer-grid > div:first-child strong');
    if(balBox)balBox.textContent=az(addResult.balance);
    amountEl.value='';
    if(noteEl)noteEl.value='';
    notify('Balans artırıldı. Yeni balans: '+az(addResult.balance));
}else if(a==='stockImport'){const t=root.querySelector('#zs-stock-text'),f=root.querySelector('#zs-stock-file').files[0],key=root.querySelector('#zs-stock-product').value;const raw=f?await f.text():t.value;const parsed=parseStockLines(raw),items=parsed.items;if(!items.length)throw Error('Heç bir hesab tanınmadı. Format: epoçt:şifrə (hər sətirdə bir hesab).');if(items.length>5000)throw Error('1–5000 hesab daxil edin.');const equal=root.querySelector('#zs-stock-equal')?.checked;const stk=Array.isArray(state.adminData?.stock)?state.adminData.stock:[];const targets=equal?stk.map(r=>r.id):[key];if(!targets.length)throw Error('Stok siyahısı boşdur.');const per=Math.floor(items.length/targets.length),rest=items.length%targets.length;if(!confirm(equal?items.length+' hesab '+targets.length+' paketə bərabər paylaşdırılsın? Hər paketə '+(rest?per+'–'+(per+1):per)+' ədəd.':items.length+' hesab əlavə edilsin?'))return;let added=0,duplicates=0,rejected=0,done=0;const result=root.querySelector('#zs-stock-result');for(let t=0;t<targets.length;t+=1){const start=t*per+Math.min(t,rest),end=start+per+(t<rest?1:0),chunk=items.slice(start,end);for(let i=0;i<chunk.length;i+=40){const part=chunk.slice(i,i+40);const r=await importStockChunk(call,targets[t],part);added+=r.added;duplicates+=r.duplicates;rejected+=r.rejected;done+=part.length;result.textContent=done+' / '+items.length;}}t.value='';root.querySelector('#zs-stock-file').value='';await refresh();notify(added+' əlavə edildi, '+duplicates+' təkrar hesab buraxıldı.');}else if(a==='stockSet'){const k=b.dataset.kind;const el=root.querySelector('[data-stock-input="'+k+'"]');if(!el.value||!el.validity.valid)throw Error('Düzgün stok sayı daxil edin.');await call('stockSet',{kind:k,count:Number(el.value)});await refresh();}else if(a==='support'){if(!/^[0-9]{9}$/.test(root.querySelector('#zs-support-order').value.replace(/\D/g,'')))throw Error('Telefon nomresini tam daxil edin.');if(!/^[0-9]{9}$/.test(root.querySelector('#zs-support-order').value.replace(/[\s()-]/g,'')))throw Error('Telefon nömrəsini düzgün daxil edin.');await call('support',{topic:root.querySelector('#zs-topic').value,order:'+994'+root.querySelector('#zs-support-order').value.replace(/\D/g,''),message:root.querySelector('#zs-support-text').value});root.querySelector('#zs-support-text').value='';toast('Müraciətiniz qəbul edildi, tezliklə sizinlə əlaqə saxlanılacaq.');}else if(a==='clearFavorites'){if(!confirm('Bütün seçilmişlər silinsin?'))return;for(const key of [...(state.profile.favorites||[])]){await call('favorite',{key,enabled:false});}await refresh();toast('Seçilmişlər təmizləndi');}else if(a==='readAll'){await call('readNotifications',{ids:[...state.topups,...state.orders].map(x=>x.id+':'+x.status)});await refresh();}else if(a==='changeReceipt'){root.querySelector('#zs-receipt').click();}else if(a==='removeReceipt'){const i=root.querySelector('#zs-receipt');i.value='';i.dispatchEvent(new Event('change',{bubbles:true}));}else if(a==='profile'){const name=root.querySelector('#zs-name').value.trim();if(!name)throw Error('Adınızı daxil edin.');if(avatarData){await call('avatar',{image:avatarData});avatarData=null;}await sdk.updateProfile(user,{displayName:name});await user.getIdToken(true);document.dispatchEvent(new Event('zepto:profile'));await refresh();toast('Məlumatlar yadda saxlanıldı.');}else if(a==='changePassword'){if(user.providerData.some(x=>x.providerId==='google.com')||!user.providerData.some(x=>x.providerId==='password'))throw Error('Bu giriş üsulu üçün şifrə dəyişmək mümkün deyil.');const old=root.querySelector('#zs-current-password').value,n=root.querySelector('#zs-new-password').value,confirmNew=root.querySelector('#zs-confirm-password').value;if(!old||n.length<6||n!==confirmNew)throw Error('Cari şifrəni və uyğun yeni şifrələri daxil edin (minimum 6 simvol).');await sdk.reauthenticateWithCredential(user,sdk.EmailAuthProvider.credential(user.email,old));await sdk.updatePassword(user,n);render();toast('Şifrə yeniləndi.');}else if(a==='topup'){const v=topupAmount(),receipt=preparedReceipt;if(!v||!receipt)throw Error('Məbləği daxil edin və düzgün qəbz yükləyin.');topupBusy=true;validateTopup();const requestId=topupRequestId||(topupRequestId=uid());const result=await call('topup',{amount:v,receipt,requestId});preparedReceipt=null;topupRequestId=null;while(loading)await new Promise(resolve=>setTimeout(resolve,50));await refresh();notify(result.warning||'Ödəniş sorğusu göndərildi.');if(tab==='wallet'){const historyPanel=root?.querySelector('#zs-payment-history');if(historyPanel)historyPanel.scrollIntoView({behavior:'smooth',block:'center'});}}else if(a==='receipt'){const box=b.closest('[data-topup]');const r=await call('receipt',{id:box.dataset.topup});const img=document.createElement('img');img.src='data:image/jpeg;base64,'+r.receipt;img.alt='m10 qəbzi';img.style.maxWidth='100%';box.append(img);}else if(a==='checkverify'){await user.reload();await user.getIdToken(true);render();notify(user.emailVerified?'E-poçt təsdiqləndi.':'Hələ təsdiqlənməyib.');}else if(a==='reset'){await sdk.sendPasswordResetEmail(auth,user.email);notify('Bərpa linki göndərildi.');}else if(a==='verify'){await sdk.sendEmailVerification(user);notify('Təsdiq linki göndərildi.');}else if(a==='logout'){await sdk.signOut(auth);location.assign('/');}else if(a==='delete'){const delReason=await deleteConfirm();if(!delReason)return;if(user.providerData.some(p=>p.providerId==='google.com'))await sdk.reauthenticateWithPopup(user,new sdk.GoogleAuthProvider());else{const p=prompt('Cari şifrəniz');if(!p)return;await sdk.reauthenticateWithCredential(user,sdk.EmailAuthProvider.credential(user.email,p));}await user.getIdToken(true);await call('delete',{reason:delReason});await sdk.signOut(auth);location.assign('/');}else if(a==='permission'){if(globalThis.Notification)notify(await Notification.requestPermission());}else if(['deliver','cancel'].includes(a)){const box=b.closest('[data-order]');if(!confirm('Əməliyyatı təsdiqləyirsiniz?'))return;await call(a,{id:box.dataset.order,login:box.querySelector('[name=login]')?.value||'',password:box.querySelector('[name=password]')?.value||'',note:box.querySelector('[name=note]')?.value||''});await refresh();}else if(['approveTopup','rejectTopup'].includes(a)){if(!confirm('Real m10 köçürməsini yoxladınız?'))return;await call(a,{id:b.closest('[data-topup]').dataset.topup});await refresh();}}catch(err){notify(err?.code?msg(err):err.message||'Xəta baş verdi.');}finally{if(a==='topup'){topupBusy=false;validateTopup();}else {b.disabled=false;if(a==='support')b.disabled=!root.querySelector('#zs-topic')?.value||!root.querySelector('#zs-support-text')?.value.trim()||!(/^[0-9]{9}$/.test((root.querySelector('#zs-support-order')?.value||'').replace(/\D/g,'')));}}},true);
async function init(){const catalogueReady=fetch('/catalog.json?v=20261217ff1').then(r=>r.json()).then(data=>{catalogue=data;}).catch(()=>{});const readTab=()=>{const k=location.hash.slice(1);if(!k||k==='overview')tab='profile';else if(k==='delivered'){tab='orders';filter='done';}else if(k==='support-form')tab='support';else tab=Object.hasOwn(tabs,k)?k:'profile';};readTab();if(root)renderSkeleton();window.addEventListener('hashchange',()=>{readTab();render();});document.addEventListener('zepto:auth',()=>{state=null;calling=null;previousPending=null;favoritePending.clear();favoriteRevision++;paymentHistoryExpanded=false;render();refresh();});await authReady;if(user)await refresh();else if(root){render();if(!firebaseConfig.apiKey)root.insertAdjacentHTML('beforeend','<p>Firebase konfiqurasiyası hələ əlavə edilməyib.</p>');}decorate();catalogueReady.then(()=>{decorate();if(root&&state&&tab==='favorites'&&root.dataset.page!=='admin')render();});let queued=false;new MutationObserver(()=>{if(!queued&&document.querySelector('[data-buy],.card.package-link,.card.steam-quick-card')){queued=true;requestAnimationFrame(()=>{queued=false;decorate();});}}).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['data-buy']});let lastPoll=Date.now();const poll=()=>{if(!user||document.hidden||!root||loading||topupBusy)return;const pending=state?.topups?.some(x=>x.status==='pending')||state?.orders?.some(x=>x.status==='pending'||x.status==='processing');const fast=root.dataset.page!=='admin'&&(tab==='wallet'||tab==='orders'||tab==='notifications'||pending);const now=Date.now();if(now-lastPoll<(fast?5000:60000))return;lastPoll=now;refresh(false);};setInterval(poll,5000);document.addEventListener('visibilitychange',()=>{if(!document.hidden&&user&&root&&!loading&&!topupBusy){lastPoll=Date.now();refresh(false);}});}init();

async function avatarJPEG(file){if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>10000000)throw Error('10 MB-dan kiçik JPG, PNG və ya WEBP seçin.');const bmp=await createImageBitmap(file);try{const side=Math.min(bmp.width,bmp.height);const c=document.createElement('canvas');c.width=c.height=256;const ctx=c.getContext('2d');ctx.drawImage(bmp,(bmp.width-side)/2,(bmp.height-side)/2,side,side,0,0,256,256);let out=c.toDataURL('image/jpeg',0.82);if(out.length>170000)out=c.toDataURL('image/jpeg',0.62);return out;}finally{bmp.close();}}
async function receiptJPEG(file){if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>10000000)throw Error('10 MB-dan kiçik JPG, PNG və ya WEBP seçin.');const image=await createImageBitmap(file);try{const scale=Math.min(1,1600/Math.max(image.width,image.height));const c=document.createElement('canvas');c.width=Math.max(1,Math.round(image.width*scale));c.height=Math.max(1,Math.round(image.height*scale));const ctx=c.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,c.width,c.height);ctx.drawImage(image,0,0,c.width,c.height);for(const quality of [.85,.7,.55,.4]){const result=c.toDataURL('image/jpeg',quality).split(',')[1];if(result.length<=650000)return result;}throw Error('Qəbz çox böyükdür. Daha kiçik şəkil seçin.');}finally{image.close();}}
let preparedReceipt=null,topupBusy=false,topupRequestId=null,receiptInput=null;
function topupAmount(){const el=root?.querySelector('#zs-topup-amount');if(!el||!el.value||!el.validity.valid)return 0;const v=Number(el.value);return Number.isFinite(v)&&v>=.01&&v<=10000&&Math.abs(v*100-Math.round(v*100))<1e-6?Math.round(v*100):0;}
function validateTopup(){const b=root?.querySelector('[data-action="topup"]'),el=root?.querySelector('#zs-receipt');if(!b||!el)return;if(el!==receiptInput){receiptInput=el;preparedReceipt=null;topupRequestId=null;}const amount=topupAmount(),note=root.querySelector('#zs-pay-validation');b.disabled=topupBusy||!amount||!preparedReceipt;const loadingOn=b.dataset.loading==='1';if(topupBusy&&!loadingOn){b.dataset.originalLabel=b.innerHTML;b.dataset.loading='1';b.classList.add('is-loading');b.setAttribute('aria-busy','true');b.innerHTML='<span class="zs-pay-spinner" aria-hidden="true"></span><span>Zəhmət olmasa gözləyin, göndərilir...</span>';}else if(!topupBusy&&loadingOn){b.classList.remove('is-loading');b.removeAttribute('aria-busy');b.innerHTML=b.dataset.originalLabel||'Ödənişi təsdiqə göndər <span>→</span>';delete b.dataset.originalLabel;delete b.dataset.loading;}note.textContent=topupBusy?'Ödəniş sorğusu göndərilir…':!amount?'0.01–10000 AZN aralığında düzgün məbləğ daxil edin.':!preparedReceipt?'Davam etmək üçün ödəniş qəbzini yükləyin.':'Ödəniş təsdiqə göndərilməyə hazırdır.';note.classList.toggle('is-ready',!b.disabled);}
document.addEventListener('input',e=>{if(e.target.id==='zs-order-search'){orderSearch=e.target.value;const q=orderSearch.trim().toLowerCase().replace(/^#/,'');let any=false;document.querySelectorAll('.zs-order').forEach(el=>{const hit=!q||(el.dataset.search||'').includes(q);el.hidden=!hit;if(hit)any=true;});const nr=document.querySelector('.zs-order-noresults');if(nr)nr.hidden=any;return;}if(e.target.id==='zs-topup-amount'){topupRequestId=null;validateTopup();}});
document.addEventListener('change',async e=>{if(e.target.id==='zs-avatar-file'){const f=e.target.files[0];if(!f)return;try{avatarData=await avatarJPEG(f);document.querySelectorAll('.zs-avatar-large').forEach(el=>{const img=document.createElement('img');img.className='zs-avatar-large';img.alt='Profil şəkli';img.src=avatarData;el.replaceWith(img);});}catch(err){notify(err.message||'Şəkil yüklənmədi.');avatarData=null;}return;}if(e.target.id!=='zs-receipt')return;const input=e.target,preview=root.querySelector('#zs-receipt-preview'),card=root.querySelector('#zs-receipt-card'),uploadLabel=root.querySelector('.zs-upload'),nameEl=root.querySelector('#zs-receipt-name'),sizeEl=root.querySelector('#zs-receipt-size'),file=input.files[0];receiptInput=input;preparedReceipt=null;topupRequestId=null;if(preview)preview.hidden=true;if(card)card.hidden=true;if(uploadLabel)uploadLabel.hidden=false;validateTopup();if(!file)return;try{const data=await receiptJPEG(file);if(!input.isConnected||input.files[0]!==file)return;preparedReceipt=data;preview.src='data:image/jpeg;base64,'+data;preview.hidden=false;nameEl.textContent=file.name;nameEl.title=file.name;sizeEl.textContent='Qəbz yükləndi · '+(file.size/1048576).toFixed(1)+' MB';card.hidden=false;if(uploadLabel)uploadLabel.hidden=true;validateTopup();}catch(err){if(input.files[0]!==file)return;input.value='';validateTopup();root.querySelector('#zs-pay-validation').textContent=err.message;}});

function toast(t){const e=document.createElement('div');e.className='zs-toast';e.setAttribute('role','status');e.textContent='✓ '+t;document.body.append(e);setTimeout(()=>e.remove(),4500);}
document.addEventListener('input',()=>{const b=root?.querySelector('[data-action="support"]');if(b)b.disabled=!root.querySelector('#zs-topic').value||!root.querySelector('#zs-support-text').value.trim()||!(/^[0-9]{9}$/.test(root.querySelector('#zs-support-order').value.replace(/\D/g,'')));});
document.addEventListener('change',async e=>{if(e.target.matches('[data-pref]')){const el=e.target;try{await call('preference',{key:el.dataset.pref,enabled:el.checked});await refresh();toast('Ayarlar yadda saxlanıldı');}catch(err){el.checked=!el.checked;notify(msg(err));}}if(e.target.id==='zs-topic')root.querySelector('[data-action="support"]').disabled=!e.target.value||!root.querySelector('#zs-support-text').value.trim()||!(/^[0-9]{9}$/.test(root.querySelector('#zs-support-order').value.replace(/\D/g,'')));});
async function stocks(){if(!document.querySelector('[data-stock]'))return;try{const r=await fetch('https://zepto-shop-api.zeptoshopaze.workers.dev/stock');if(!r.ok)return;const data=await r.json();document.querySelectorAll('[data-stock]').forEach(e=>{const n=Array.isArray(data.stock)?data.stock.reduce((sum,x)=>sum+(Number(x.available)||0),0):data[e.dataset.stock];if(Number.isInteger(n)){e.textContent='Stok: '+n;e.classList.toggle('zs-stock-zero',n===0);}});}catch{}}stocks();

function deleteConfirm(){return new Promise(resolve=>{const d=document.createElement('dialog');d.className='zs-buy-dialog zs-delete-dialog';const reasons=['Qiymətlər çox bahadır','İstədiyim məhsulu tapa bilmədim','Xidmət keyfiyyəti / dəstək məni qane etmədi','Artıq bu xidmətlərdən istifadə etmirəm','Başqa hesabım var','Digər'];d.innerHTML=`<h2>Hesabı həmişəlik sil?</h2><p>Bu əməliyyat geri qaytarılmır.</p><p>Hesabınızı niyə silmək istəyirsiniz?</p>${reasons.map(r=>`<label class="zs-del-reason"><input type="radio" name="del-reason" value="${esc(r)}"> ${r}</label>`).join('')}<textarea class="zs-del-other" placeholder="Səbəbinizi yazın" maxlength="300" hidden></textarea><p>Təsdiqləmək üçün aşağıya <strong>SİL</strong> yazın.</p><input class="zs-del-confirm" aria-label="Təsdiq" placeholder="SİL"><div class="zs-del-actions"><button data-cancel>Ləğv et</button> <button data-yes class="zs-del-yes" disabled>Hesabı birdəfəlik sil</button></div>`;document.body.append(d);const input=d.querySelector('.zs-del-confirm'),yes=d.querySelector('[data-yes]'),other=d.querySelector('.zs-del-other');const valid=()=>{const sel=d.querySelector('input[name="del-reason"]:checked');other.hidden=!(sel&&sel.value==='Digər');yes.disabled=!(input.value.trim().toLocaleUpperCase('az')==='SİL'&&sel&&((sel.value!=='Digər')||other.value.trim().length>0));};d.querySelectorAll('input[name="del-reason"]').forEach(r=>r.onchange=valid);other.oninput=valid;input.oninput=valid;yes.onclick=()=>{const sel=d.querySelector('input[name="del-reason"]:checked');d.dataset.reason=sel&&sel.value==='Digər'?other.value.trim():sel?sel.value:'';d.close('yes');};d.querySelector('[data-cancel]').onclick=()=>d.close();d.onclose=()=>{resolve(d.returnValue==='yes'?d.dataset.reason||'':false);d.remove();};d.showModal();});}


let orderIconInstance = 0;
function orderPackageIcon(key, name) {
    const [category, packageName] = String(key || "").split(":");
    if (category === "pubg") {
        const knownKey = catalogue[key] ? key : "pubg:" + (name || packageName || "");
        return favoritePackageIcon(knownKey);
    }
    if (category !== "config" || (packageName || name) !== "Premium Config") return kindIcon(key);
    const icon = "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"32\" height=\"32\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"none\" aria-hidden=\"true\" style=\"display: inline-block; vertical-align: middle; filter: drop-shadow(rgba(140, 110, 255, 0.45) 0px 0px 6px); color: rgb(238, 240, 255);\"><path d=\"M6 3h12l4 6-10 12L2 9 6 3Z\" fill=\"rgba(91,65,190,.18)\" stroke=\"#a989ff\" stroke-width=\"1.5\" stroke-linejoin=\"round\"></path><path d=\"M2 9h20M6 3l3 6 3 12 3-12 3-6\" stroke=\"#50d7ff\" stroke-width=\"1.3\" stroke-linejoin=\"round\"></path></svg>";
    const prefix = "zs-order-icon-" + (++orderIconInstance) + "-";
    const markup = icon.replace(/ id="([\w:-]+)"/g, (_, id) => " id=\"" + prefix + id + "\"")
        .replace(/url\(#([\w:-]+)\)/g, (_, id) => "url(#" + prefix + id + ")")
        .replace(/(href=")#([\w:-]+)"/g, (_, attr, id) => attr + "#" + prefix + id + "\"");
    return `<span class="zs-kind" aria-hidden="true" style="display:inline-grid;place-items:center;flex:none;width:44px;height:44px;font-size:30px;line-height:1;">${markup}</span>`;
}
function productImageSrc(k){const p=catalogue[k];if(!p)return '';const specials={'Mumya Random':'/mumya-random.webp?v=img20261221','Sadə Random':'/sade-random.webp?v=img20261221','Premium Random':'/premium-random.webp?v=img20261221','Destansı Random':'/destansi-random.webp?v=img20261221','Buz Random':'/buz-random.webp?v=img20261221','Maskara Random':'/maskara-random.webp?v=img20261221','VIP Random':'/vip-random.webp','Kertenkele Random':'/kertenkele-random.webp'};if(specials[p.name])return specials[p.name];const kinds={pubg:'/pubg-mobile-cover.webp',uc:'/pubg-uc-cover.webp',steam:'/steam-cover.webp',tiktok:'/tiktok-jeton-cover.webp',config:'/pubg-config-square.webp'};const kind=p.kind||String(k).split(':')[0];if(kind==='tiktok'){const amt=String(k).split(':')[1];if(amt&&/^\d+$/.test(amt))return '/tiktok-jeton/tiktok_'+amt+'_jeton.png?v=jetoncoin20261216';}return kinds[kind]||'/logo.png';}
function favoritePackageIcon(k) {
    const name = catalogue[k]?.name || '';
    const icons = {"Sadə Random":`<svg xmlns="http://www.w3.org/2000/svg" width="1em" height="1em" viewBox="0 0 24 24" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="display:inline-block;vertical-align:-0.12em;filter:drop-shadow(0 0 8px rgba(251,113,133,.5))"><circle cx="11" cy="13" r="8" stroke="#fb7185" stroke-width="1.8"/><circle cx="11" cy="13" r="4.5" stroke="#fb7185" stroke-width="1.8"/><circle cx="11" cy="13" r="1.4" fill="#38bdf8" stroke="none"/><path d="M11 13 19.5 4.5" stroke="#38bdf8" stroke-width="1.8"/><path d="M19.5 4.5 15.2 4.8M19.5 4.5l-.3 4.3" stroke="#38bdf8" stroke-width="1.8"/></svg>`,"Premium Random":`<svg xmlns="http://www.w3.org/2000/svg" width="1em" height="1em" viewBox="0 0 24 24" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="display:inline-block;vertical-align:-0.12em;filter:drop-shadow(0 0 8px rgba(168,85,255,.5))"><path d="M6 3h12l4 6-10 12L2 9Z" fill="rgba(91,65,190,.22)" stroke="#a989ff" stroke-width="1.6"/><path d="M2 9h20M6 3l3 6 3 12 3-12 3-6" stroke="#50d7ff" stroke-width="1.4"/></svg>`,"Destansı Random":`<svg xmlns="http://www.w3.org/2000/svg" width="1em" height="1em" viewBox="0 0 24 24" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="display:inline-block;vertical-align:-0.12em;filter:drop-shadow(0 0 8px rgba(251,191,36,.45))"><path d="M7 3.5h10V9a5 5 0 0 1-10 0Z" stroke="#fbbf24" stroke-width="1.7"/><path d="M7 5H4.6a2.4 2.4 0 0 0 2.5 3.8M17 5h2.4a2.4 2.4 0 0 1-2.5 3.8" stroke="#fbbf24" stroke-width="1.7"/><path d="M12 14v2.6M9.8 16.6h4.4V21H9.8ZM9 21h6" stroke="#f59e0b" stroke-width="1.7"/></svg>`,"Buz Random":`<svg xmlns="http://www.w3.org/2000/svg" width="1em" height="1em" viewBox="0 0 24 24" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="display:inline-block;vertical-align:-0.12em;filter:drop-shadow(0 0 8px rgba(56,189,248,.5))"><path d="M12 3v18M4.2 7.5l15.6 9M19.8 7.5 4.2 16.5" stroke="#38bdf8" stroke-width="1.7"/><path d="M12 3 9.8 5.4M12 3l2.2 2.4M12 21l-2.2-2.4M12 21l2.2-2.4M4.2 7.5 7.4 7M4.2 7.5l.6 3.2M19.8 16.5l-3.2-.5M19.8 16.5l-.6-3.2M19.8 7.5l-3.2-.5M19.8 7.5l-.6 3.2M4.2 16.5l3.2-.5M4.2 16.5l.6-3.2" stroke="#7dd3fc" stroke-width="1.4"/></svg>`,"Maskara Random":`<svg xmlns="http://www.w3.org/2000/svg" width="1.3em" height="1.3em" viewBox="0 0 24 24" fill="none" aria-hidden="true" style="display:inline-block;vertical-align:-0.2em;filter:drop-shadow(0 0 9px rgba(56,189,248,.5))"><g transform="translate(15.9 11.2) rotate(13) scale(.94)"><path fill="#fbbf24" stroke="#f59e0b" stroke-width="1" stroke-linejoin="round" d="M-6.2 -5.2C-3.2 -7.4 3.2 -7.4 6.2 -5.2 6.8 -1 5.6 3.2 3 5 1 6.2 -1 6.2 -3 5 -5.6 3.2 -6.8 -1 -6.2 -5.2Z"/><ellipse cx="-2.9" cy="-1.6" rx="1.15" ry=".72" fill="#3a2403"/><ellipse cx="2.9" cy="-1.6" rx="1.15" ry=".72" fill="#3a2403"/><path d="M-2.7 3.6c.9-1.3 1.7-1.9 2.7-1.9s1.8.6 2.7 1.9" stroke="#3a2403" stroke-width="1.3" stroke-linecap="round"/></g><g transform="translate(8.4 13.4) rotate(-14)"><path fill="#38bdf8" stroke="#bae6fd" stroke-width="1" stroke-linejoin="round" d="M-6.2 -5.2C-3.2 -7.4 3.2 -7.4 6.2 -5.2 6.8 -1 5.6 3.2 3 5 1 6.2 -1 6.2 -3 5 -5.6 3.2 -6.8 -1 -6.2 -5.2Z"/><ellipse cx="-2.9" cy="-1.7" rx="1.2" ry=".78" fill="#082f49"/><ellipse cx="2.9" cy="-1.7" rx="1.2" ry=".78" fill="#082f49"/><path d="M-3 1.4c.9 1.7 1.9 2.6 3 2.6s2.1-.9 3-2.6c-1 .5-2 .7-3 .7s-2-.2-3-.7Z" fill="#082f49"/></g></svg>`,"VIP Random":`<svg xmlns="http://www.w3.org/2000/svg" width="1.3em" height="1.3em" viewBox="0 0 24 24" fill="none" aria-hidden="true" style="display:inline-block;vertical-align:-0.2em;filter:drop-shadow(0 0 9px rgba(251,146,60,.6))"><path d="M12 1.4c1.6 4.3-1.9 6.4-3.5 8.6-1.4 1.9-2.4 3.8-2.4 6.1a6.2 6.2 0 0 0 12.3 0c0-2-.7-3.7-1.9-5.2-.4 1.5-1.2 2.4-2.5 3 .7-3.5-.2-7.5-2-12.5Z" fill="#f97316"/><path d="M12 21.8a3.7 3.7 0 0 1-3.7-3.7c0-1.8 1.3-3 3.7-5.2 2.4 2.2 3.7 3.4 3.7 5.2a3.7 3.7 0 0 1-3.7 3.7Z" fill="#fbbf24"/></svg>`,"Mumya Random":`<svg xmlns="http://www.w3.org/2000/svg" width="1.45em" height="1.45em" viewBox="0 0 24 24" fill="none" aria-hidden="true" style="display:inline-block;vertical-align:-0.22em;filter:drop-shadow(0 0 9px rgba(196,181,253,.6))"><path d="M12 2.8a7.2 7.2 0 0 1 7.2 7.2c0 2.9-1.1 4.9-2.5 6.4v2.7a2 2 0 0 1-2 2H9.3a2 2 0 0 1-2-2v-2.7C5.9 14.9 4.8 12.9 4.8 10A7.2 7.2 0 0 1 12 2.8Z" fill="#ede9fe" stroke="#a78bfa" stroke-width="1.1" stroke-linejoin="round"/><ellipse cx="9.1" cy="11.7" rx="1.75" ry="2.15" fill="#1e1b3a"/><ellipse cx="14.9" cy="11.7" rx="1.75" ry="2.15" fill="#1e1b3a"/><path d="M12 13.3l-1.25 2.5h2.5Z" fill="#1e1b3a"/><path d="M10 21v-2.4M12 21v-2.8M14 21v-2.4" stroke="#8b5cf6" stroke-width="1.15" stroke-linecap="round"/><path d="M6.9 15.6l2 .9M17.1 15.6l-2 .9" stroke="#a78bfa" stroke-width="1" stroke-linecap="round"/><path d="M14.6 4.2l-1.1 2.1 1.7 1.3" stroke="#8b5cf6" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"/></svg>`};

    if (k.startsWith('pubg:') && icons[name]) {
        return `<span class="zs-random-favorite-icon" style="display:inline-grid;place-items:center;width:52px;height:52px;font-size:32px;line-height:1;border-radius:14px;background:rgba(139,92,246,.10);">${icons[name]}</span>`;
    }

    return kindIcon(k);
}

/* ZEPTO NAV JS START */

(function () {
    const selector = '.header .nav a, #uc-mobile-nav a';

    let navigating = false;

    document.addEventListener('click', function(e) {
        const a = e.target.closest(selector);

        if (!a || !a.href) return;

        if (e.ctrlKey || e.metaKey || e.shiftKey ||
            e.altKey || e.button !== 0 ||
            a.hasAttribute('download') ||
            (a.target && a.target !== '_self')) return;

        if (new URL(a.href).origin !== location.origin) return;

        if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

        e.preventDefault();
        e.stopImmediatePropagation();

        if (navigating) return;
        navigating = true;

        a.style.setProperty('display', 'inline-block', 'important');
        a.style.setProperty('color', '#d8b4fe', 'important');
        a.style.setProperty('border-radius', '8px', 'important');
        a.style.setProperty('transition', 'none', 'important');

        a.animate([
            {
                transform: 'scale(1)',
                backgroundColor: 'rgba(139,92,246,0)'
            },
            {
                transform: 'scale(.90)',
                backgroundColor: 'rgba(139,92,246,.30)'
            },
            {
                transform: 'scale(1)',
                backgroundColor: 'rgba(139,92,246,.10)'
            }
        ], {
            duration: 180,
            easing: 'ease-in-out',
            fill: 'forwards'
        });

        setTimeout(() => {
            navigating = false;
            location.assign(a.href);
        }, 180);

    }, true);
})();

/* ZEPTO NAV JS END */

/* ZEPTO PHONE FORMAT */

document.addEventListener('input',function(e){
    const input=e.target;
    if(input.id!=='zs-support-order')return;

    let digits=input.value.replace(/\D/g,'');

    if(digits.length===12&&digits.startsWith('994')){
        digits=digits.slice(3);
    }

    if(digits.length===10&&digits.startsWith('0'))digits=digits.slice(1); digits=digits.slice(0,9);

    input.value=[
        digits.slice(0,2),
        digits.slice(2,5),
        digits.slice(5,7),
        digits.slice(7,9)
    ].filter(Boolean).join(' ');
});

document.addEventListener('paste',function(e){
    const input=e.target;
    if(input.id!=='zs-support-order')return;

    e.preventDefault();

    let digits=e.clipboardData.getData('text').replace(/\D/g,'');

    if(digits.startsWith('994')&&digits.length===12)
        digits=digits.slice(3);

    if(digits.startsWith('0')&&digits.length===10)
        digits=digits.slice(1);

    input.value=digits.slice(0,9);
    input.dispatchEvent(new Event('input',{bubbles:true}));
});

{ const style = document.createElement("style"); style.id = "zepto-responsive-order-cards"; style.textContent = "\n        .zs-shop .zs-order {\n          display:grid; grid-template-columns:minmax(0,1fr) auto; align-items:center;\n          gap:10px 20px; padding:14px 20px 18px;\n        }\n        .zs-shop .zs-order > .zs-row:first-child {\n          grid-column:1 / -1; flex-wrap:nowrap; justify-content:space-between; gap:8px;\n        }\n        .zs-shop .zs-order .zs-order-main {\n          display:grid; grid-template-columns:auto minmax(0,1fr) auto;\n          align-items:center; justify-content:initial; gap:10px;\n        }\n        .zs-shop .zs-order .zs-order-main > div { overflow-wrap:anywhere; }\n        .zs-shop .zs-order .zs-order-main > div > p { margin:3px 0 0; font-size:.875rem; }\n        .zs-shop .zs-order .zs-order-main > strong { margin:0; white-space:nowrap; }\n        .zs-shop .zs-order > button[data-detail] { width:auto; margin:0; min-height:44px; }\n        .zs-shop .zs-order .zs-order-copy-trigger {\n          display:inline-flex; align-items:center; min-height:44px; max-width:100%;\n          margin:0; padding:0; border:0; background:transparent; color:#d9c9f9;\n          touch-action:manipulation;\n        }\n        .zs-order-copy-pill {\n          display:inline-flex; align-items:center; gap:6px; min-height:27px;\n          padding:2px 8px; border:1px solid #584576; border-radius:999px;\n          background:#231b36; font-size:.75rem; line-height:1; white-space:nowrap;\n        }\n        .zs-order-copy-pill code { font:inherit; font-variant-numeric:tabular-nums; }\n        .zs-order-copy-pill svg { flex:none; width:13px; height:13px; }\n        .zs-order-copy-trigger:hover .zs-order-copy-pill { border-color:#aa82ed; color:#eee2ff; }\n        .zs-order-copy-trigger:focus-visible { outline:2px solid #ba99ff; outline-offset:2px; }\n        .zs-order-copy-trigger .zs-order-copy-check { display:none; }\n        .zs-order-copy-trigger.is-order-copied .zs-order-copy-symbol { display:none; }\n        .zs-order-copy-trigger.is-order-copied .zs-order-copy-check { display:block; color:#70edaa; }\n        .zs-order-copy-status {\n          position:absolute; width:1px; height:1px; padding:0; margin:-1px;\n          overflow:hidden; clip-path:inset(50%); white-space:nowrap;\n        }\n        @media (max-width:767.98px) {\n          .zs-shop .zs-order { grid-template-columns:minmax(0,1fr); gap:7px; padding:9px 12px 12px; }\n          .zs-shop .zs-order .zs-order-main { gap:8px; }\n          .zs-shop .zs-order .zs-order-main > strong { font-size:1rem; }\n          .zs-shop .zs-order > button[data-detail] { width:100%; box-sizing:border-box; }\n        }\n    "; document.head.append(style); }
