const $ = id => document.getElementById(id);
const currency = n => (Number(n)||0).toLocaleString('es-CO',{style:'currency',currency:'COP',maximumFractionDigits:0});
const val = id => Math.max(0, Number($(id)?.value)||0);
const div = (a,b) => b ? a/b : 0;
const pct = n => `${(n*100).toFixed(2)}%`;
const mult = n => `${n.toFixed(2)}x`;
const put = (id,v) => { if($(id)) $(id).textContent=v; };
const inputs = ['spend','impressions','reach','linkClicks','lpv','metaPurchases','metaRevenue','addToCart','checkouts','revenue','orders','sessions','cogs','shipping','fees','refunds','purchases'];
const get = () => Object.fromEntries(inputs.map(id=>[id,val(id)]));

function render(){
 const d=get(), gross=d.revenue-d.cogs, variable=gross-d.shipping-d.fees-d.refunds, afterAds=variable-d.spend;
 const roas=div(d.metaRevenue,d.spend), mer=div(d.revenue,d.spend), aov=div(d.revenue,d.orders), cpa=div(d.spend,d.purchases), cvr=div(d.orders,d.sessions);
 put('kRevenue',currency(d.revenue));put('kSpend',currency(d.spend));put('kRoas',mult(roas));put('kMer',mult(mer));put('kOrders',d.orders.toLocaleString('es-CO'));put('kAov',currency(aov));put('kCpa',currency(cpa));put('kCvr',pct(cvr));
 put('mCpm',currency(div(d.spend*1000,d.impressions)));put('mCpc',currency(div(d.spend,d.linkClicks)));put('mCtr',pct(div(d.linkClicks,d.impressions)));put('mFreq',div(d.impressions,d.reach).toFixed(2));put('mRoas',mult(roas));put('mCplpv',currency(div(d.spend,d.lpv)));put('mCpaCart',currency(div(d.spend,d.addToCart)));put('mCpi',currency(div(d.spend,d.checkouts)));
 const margin=div(variable,d.revenue), grossMargin=div(gross,d.revenue), be=margin>0?1/margin:0;
 put('pBreakEven',mult(be));put('pGross',pct(grossMargin));put('pMargin',pct(margin));put('pContribution',currency(afterAds));put('pPoas',mult(div(variable,d.spend)));put('pRps',currency(div(d.revenue,d.sessions)));
 const health=[
  ['ROAS atribuido',mult(roas),roas>=3?'good':roas>=1.5?'warn':'bad'],
  ['MER de tienda',mult(mer),mer>=3?'good':mer>=1.5?'warn':'bad'],
  ['Margen contribución',pct(margin),margin>=.25?'good':margin>=.1?'warn':'bad'],
  ['Resultado después de ads',currency(afterAds),afterAds>0?'good':'bad']
 ];
 $('health').innerHTML=health.map(x=>`<div class="health-row"><span>${x[0]}</span><b class="${x[2]}">${x[1]}</b></div>`).join('');
 const stages=[['Impresiones',d.impressions],['Clics enlace',d.linkClicks],['Landing views',d.lpv],['Añadir al carrito',d.addToCart],['Inicios de pago',d.checkouts],['Compras Meta',d.metaPurchases]];
 const max=Math.max(...stages.map(x=>x[1]),1);
 const html=stages.map(([name,n])=>`<div class="funnel-item"><label>${name}</label><div class="track"><div class="fill" style="width:${Math.max(n/max*100,n?1:0)}%"></div></div><b>${n.toLocaleString('es-CO')}</b></div>`).join('');
 $('miniFunnel').innerHTML=html;$('fullFunnel').innerHTML=html;
 const rates=[['CTR enlace / impresiones',pct(div(d.linkClicks,d.impressions))],['Landing views / clics',pct(div(d.lpv,d.linkClicks))],['Carrito / landing views',pct(div(d.addToCart,d.lpv))],['Checkout / carritos',pct(div(d.checkouts,d.addToCart))],['Compra / checkouts',pct(div(d.metaPurchases,d.checkouts))],['Compra / sesiones tienda',pct(cvr)]];
 $('funnelRates').innerHTML=rates.map(x=>`<div class="rate-row"><span>${x[0]}</span><b>${x[1]}</b></div>`).join('');
}
inputs.forEach(id=>$(id).addEventListener('input',render));
document.querySelectorAll('.nav').forEach(btn=>btn.addEventListener('click',()=>{
 document.querySelectorAll('.nav').forEach(x=>x.classList.remove('active'));btn.classList.add('active');
 document.querySelectorAll('.tab-panel').forEach(x=>x.classList.remove('active'));$(btn.dataset.tab).classList.add('active');
 $('pageTitle').textContent=btn.querySelector('span').textContent;
}));
const demo={spend:3000000,impressions:450000,reach:180000,linkClicks:9000,lpv:7200,metaPurchases:75,metaRevenue:15000000,addToCart:850,checkouts:310,revenue:15000000,orders:50,sessions:30000,cogs:6000000,shipping:350000,fees:300000,refunds:150000,purchases:75};
$('loadDemo').addEventListener('click',()=>{Object.entries(demo).forEach(([k,v])=>$(k).value=v);render()});
let campaigns=[{name:'Prospecting | Broad',spend:1200000,purchases:28,revenue:5600000},{name:'Remarketing | Website',spend:650000,purchases:22,revenue:4400000}];
function renderCampaigns(){ $('campaignRows').innerHTML=campaigns.map((c,i)=>`<tr><td><input class="campaign-input campaign-name" data-i="${i}" data-k="name" value="${c.name.replace(/"/g,'&quot;')}"></td><td><input class="campaign-input" type="number" min="0" data-i="${i}" data-k="spend" value="${c.spend}"></td><td><input class="campaign-input" type="number" min="0" data-i="${i}" data-k="purchases" value="${c.purchases}"></td><td><input class="campaign-input" type="number" min="0" data-i="${i}" data-k="revenue" value="${c.revenue}"></td><td>${currency(div(c.spend,c.purchases))}</td><td><b class="${div(c.revenue,c.spend)>=2?'good':'warn'}">${mult(div(c.revenue,c.spend))}</b></td><td><button class="delete" data-del="${i}" aria-label="Eliminar campaña">×</button></td></tr>`).join('');}
$('campaignRows').addEventListener('change',e=>{const el=e.target;if(el.dataset.i!==undefined){campaigns[Number(el.dataset.i)][el.dataset.k]=el.dataset.k==='name'?el.value:Math.max(0,Number(el.value)||0);renderCampaigns()}});
$('campaignRows').addEventListener('click',e=>{if(e.target.dataset.del!==undefined){campaigns.splice(Number(e.target.dataset.del),1);renderCampaigns()}});
$('addCampaign').addEventListener('click',()=>{campaigns.push({name:'Nueva campaña',spend:0,purchases:0,revenue:0});renderCampaigns()});
$('exportCsv').addEventListener('click',()=>{
 const d=get(), rows=[['metric','value'],...Object.entries(d),['roas_meta',div(d.metaRevenue,d.spend)],['mer',div(d.revenue,d.spend)],['store_conversion_rate',div(d.orders,d.sessions)],['aov',div(d.revenue,d.orders)],['cpa',div(d.spend,d.purchases)],['contribution_after_ads',d.revenue-d.cogs-d.shipping-d.fees-d.refunds-d.spend]];
 const csv=rows.map(r=>r.map(v=>`"${String(v).replace(/"/g,'""')}"`).join(',')).join('\n');const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));a.download='growth-os-kpi-report.csv';a.click();URL.revokeObjectURL(a.href);
});
render();renderCampaigns();
