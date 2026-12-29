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
 const roas=div(d.metaRevenue,d.spend), mer=div(d.revenue,d.spend), aov=div(d.revenue,d.orders), cpa=div(d.spend,d.metaPurchases), cvr=div(d.orders,d.sessions);
 put('kRevenue',currency(d.revenue));put('kSpend',currency(d.spend));put('kRoas',mult(roas));put('kMer',mult(mer));put('kOrders',d.orders.toLocaleString('es-CO'));put('kAov',currency(aov));put('kCpa',currency(cpa));put('kCvr',pct(cvr));
 put('mCpm',currency(div(d.spend*1000,d.impressions)));put('mCpc',currency(div(d.spend,d.linkClicks)));put('mCtr',pct(div(d.linkClicks,d.impressions)));put('mFreq',div(d.impressions,d.reach).toFixed(2));put('mRoas',mult(roas));put('mCplpv',currency(div(d.spend,d.lpv)));put('mCpaCart',currency(div(d.spend,d.addToCart)));put('mCpi',currency(div(d.spend,d.checkouts)));
 const margin=div(variable,d.revenue), grossMargin=div(gross,d.revenue), be=margin>0?1/margin:0;
 put('pBreakEven',mult(be));put('pGross',pct(grossMargin));put('pMargin',pct(margin));put('pContribution',currency(afterAds));put('pPoas',mult(div(variable,d.spend)));put('pRps',currency(div(d.revenue,d.sessions)));
 const health=[['ROAS atribuido',mult(roas),roas>=3?'good':roas>=1.5?'warn':'bad'],['MER de tienda',mult(mer),mer>=3?'good':mer>=1.5?'warn':'bad'],['Margen contribución',pct(margin),margin>=.25?'good':margin>=.1?'warn':'bad'],['Resultado después de ads',currency(afterAds),afterAds>0?'good':'bad']];
 $('health').innerHTML=health.map(x=>`<div class="health-row"><span>${x[0]}</span><b class="${x[2]}">${x[1]}</b></div>`).join('');
 const stages=[['Impresiones',d.impressions],['Clics enlace',d.linkClicks],['Landing views',d.lpv],['Añadir al carrito',d.addToCart],['Inicios de pago',d.checkouts],['Compras Meta',d.metaPurchases]], max=Math.max(...stages.map(x=>x[1]),1);
 const fh=stages.map(([name,n])=>`<div class="funnel-item"><label>${name}</label><div class="track"><div class="fill" style="width:${Math.max(n/max*100,n?1:0)}%"></div></div><b>${n.toLocaleString('es-CO')}</b></div>`).join('');
 $('miniFunnel').innerHTML=fh;$('fullFunnel').innerHTML=fh;
 const rates=[['CTR enlace / impresiones',pct(div(d.linkClicks,d.impressions))],['Landing views / clics',pct(div(d.lpv,d.linkClicks))],['Carrito / landing views',pct(div(d.addToCart,d.lpv))],['Checkout / carritos',pct(div(d.checkouts,d.addToCart))],['Compra / checkouts',pct(div(d.metaPurchases,d.checkouts))],['Compra / sesiones tienda',pct(cvr)]];
 $('funnelRates').innerHTML=rates.map(x=>`<div class="rate-row"><span>${x[0]}</span><b>${x[1]}</b></div>`).join('');
}
inputs.forEach(id=>$(id).addEventListener('input',render));
document.querySelectorAll('.nav').forEach(btn=>btn.addEventListener('click',()=>{document.querySelectorAll('.nav').forEach(x=>x.classList.remove('active'));btn.classList.add('active');document.querySelectorAll('.tab-panel').forEach(x=>x.classList.remove('active'));$(btn.dataset.tab).classList.add('active');$('pageTitle').textContent=btn.querySelector('span').textContent;}));
const demo={spend:3000000,impressions:450000,reach:180000,linkClicks:9000,lpv:7200,metaPurchases:75,metaRevenue:15000000,addToCart:850,checkouts:310,revenue:15000000,orders:50,sessions:30000,cogs:6000000,shipping:350000,fees:300000,refunds:150000,purchases:75};
$('loadDemo').addEventListener('click',()=>{Object.entries(demo).forEach(([k,v])=>$(k).value=v);$('dataStatus').textContent='DATOS DE DEMOSTRACIÓN';render();});
let campaigns=[{name:'Prospecting | Broad',spend:1200000,purchases:28,revenue:5600000},{name:'Remarketing | Website',spend:650000,purchases:22,revenue:4400000}];
function renderCampaigns(){$('campaignRows').innerHTML=campaigns.map((c,i)=>`<tr><td><input class="campaign-input campaign-name" data-i="${i}" data-k="name" value="${c.name.replace(/"/g,'&quot;')}"></td><td><input class="campaign-input" type="number" min="0" data-i="${i}" data-k="spend" value="${c.spend}"></td><td><input class="campaign-input" type="number" min="0" data-i="${i}" data-k="purchases" value="${c.purchases}"></td><td><input class="campaign-input" type="number" min="0" data-i="${i}" data-k="revenue" value="${c.revenue}"></td><td>${currency(div(c.spend,c.purchases))}</td><td><b class="${div(c.revenue,c.spend)>=2?'good':'warn'}">${mult(div(c.revenue,c.spend))}</b></td><td><button class="delete" data-del="${i}" aria-label="Eliminar campaña">×</button></td></tr>`).join('');}
$('campaignRows').addEventListener('change',e=>{const el=e.target;if(el.dataset.i!==undefined){campaigns[Number(el.dataset.i)][el.dataset.k]=el.dataset.k==='name'?el.value:Math.max(0,Number(el.value)||0);renderCampaigns();}});
$('campaignRows').addEventListener('click',e=>{if(e.target.dataset.del!==undefined){campaigns.splice(Number(e.target.dataset.del),1);renderCampaigns();}});
$('addCampaign').addEventListener('click',()=>{campaigns.push({name:'Nueva campaña',spend:0,purchases:0,revenue:0});renderCampaigns();});
$('exportCsv').addEventListener('click',()=>{const d=get(),rows=[['metric','value'],...Object.entries(d),['meta_roas',div(d.metaRevenue,d.spend)],['mer',div(d.revenue,d.spend)],['store_conversion_rate',div(d.orders,d.sessions)],['aov',div(d.revenue,d.orders)],['meta_cpa',div(d.spend,d.metaPurchases)],['contribution_after_ads',d.revenue-d.cogs-d.shipping-d.fees-d.refunds-d.spend]];const csv=rows.map(r=>r.map(v=>`"${String(v).replace(/"/g,'""')}"`).join(',')).join('\n');const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));a.download='growth-os-kpi-report.csv';a.click();URL.revokeObjectURL(a.href);});

// Universal CSV import: preserve every source column and expose a dynamic metric catalog.
let parsedRows=[], headers=[], sourceFileName='';
const fieldDefs=[
 ['spend','spend','Amount spent (COP)'],
 ['impressions','impressions','Impressions'],
 ['reach','reach','Reach'],
 ['linkClicks','outboundClicks','Outbound clicks'],
 ['lpv','landingPageViews','Landing page views'],
 ['metaPurchases','purchases','Purchases / Results'],
 ['metaRevenue','purchaseValue','Purchases conversion value'],
 ['addToCart','addToCart','Adds to cart'],
 ['checkouts','checkouts','Checkouts initiated']
];
const categoryRules=[
 ['Entrega y presupuesto',/spend|amount spent|budget|delivery|impressions|reach|frequency|cpm|meta accounts reached/],
 ['Compras y rentabilidad',/purchase|purchases|roas|conversion value|cost per result|result indicator|results/],
 ['Checkout y carrito',/checkout|cart|carrito|pagos iniciados/],
 ['Contenido y landing',/content|landing page|view|visita|visualiz/],
 ['Clics y tráfico',/click|ctr|cpc|traffic/],
 ['Video',/video|play|thruplay|reprodu/],
 ['Mensajería',/messag|conversation|mensaje|conversacion/],
 ['Configuración y fechas',/reporting|campaign name|ad set|ad name|date|attribution|status|indicator/]
];
function norm(s){return String(s??'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[_-]/g,' ').replace(/\s+/g,' ').trim();}
function detectDelimiter(text){const line=(text.split(/\r?\n/).find(x=>x.trim())||'');let quoted=false,counts={',':0,';':0,'\t':0};for(let i=0;i<line.length;i++){const c=line[i];if(c==='"'){if(quoted&&line[i+1]==='"')i++;else quoted=!quoted;}else if(!quoted&&c in counts)counts[c]++;}return Object.entries(counts).sort((a,b)=>b[1]-a[1])[0][1]?Object.entries(counts).sort((a,b)=>b[1]-a[1])[0][0]:',';}
function parseCSV(text){text=String(text||'').replace(/^\uFEFF/,'');const delimiter=detectDelimiter(text);const rows=[];let row=[],cell='',quoted=false;for(let i=0;i<text.length;i++){const ch=text[i];if(ch==='"'){if(quoted&&text[i+1]==='"'){cell+='"';i++;}else quoted=!quoted;}else if(ch===delimiter&&!quoted){row.push(cell);cell='';}else if((ch==='\n'||ch==='\r')&&!quoted){if(ch==='\r'&&text[i+1]==='\n')i++;row.push(cell);if(row.some(v=>v.trim()!==''))rows.push(row);row=[];cell='';}else cell+=ch;}row.push(cell);if(row.some(v=>v.trim()!==''))rows.push(row);return rows;}
function num(v){let s=String(v??'').trim().replace(/\s/g,'').replace(/[^\d,.-]/g,'');if(!s)return 0;if(s.includes(',')&&s.includes('.')){if(s.lastIndexOf(',')>s.lastIndexOf('.'))s=s.replace(/\./g,'').replace(',','.');else s=s.replace(/,/g,'');}else if(s.includes(',')){const parts=s.split(',');s=parts.length===2&&parts[1].length<=2?s.replace(',','.'):s.replace(/,/g,'');}else if((s.match(/\./g)||[]).length>1)s=s.replace(/\./g,'');else if(s.includes('.')&&s.split('.')[1].length===3)s=s.replace('.','');const n=Number(s);return Number.isFinite(n)?n:0;}
function escapeHtml(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function findHeader(patterns){for(const p of patterns){const i=headers.findIndex(h=>norm(h)===norm(p));if(i>=0)return i;}for(const p of patterns){const i=headers.findIndex(h=>norm(h).includes(norm(p)));if(i>=0)return i;}return -1;}
function findExactHeader(names){const wanted=names.map(norm);return headers.findIndex(h=>wanted.includes(norm(h)));}
function detectStandardColumns(){
 const exact={
  spend:['Amount spent (COP)','Amount spent','Importe gastado','Gasto'],
  impressions:['Impressions','Impresiones'],reach:['Reach','Alcance'],
  outboundClicks:['Outbound clicks','Clics salientes'],
  uniqueLinkClicks:['Unique link clicks','Clics únicos en el enlace'],
  landingPageViews:['Landing page views','Visitas a la página de destino'],
  purchaseValue:['Purchases conversion value','Purchase conversion value','Valor de conversión de compras'],
  addToCart:['Adds to cart','Add to cart','Agregados al carrito'],
  checkouts:['Checkouts initiated','Inicios de pago'],
  results:['Results','Resultados'],resultIndicator:['Result indicator','Indicador de resultado'],
  purchaseCount:['Website purchases','Purchases','Compras']
 };
 const found={};Object.entries(exact).forEach(([k,a])=>found[k]=k==='purchaseCount'?findExactHeader(a):findHeader(a));
 // Meta exports often put purchase count in Results and identify its event in Result indicator.
 let purchaseCount=found.purchaseCount;
 if(purchaseCount<0&&found.results>=0){const indicator=found.resultIndicator;const purchaseRows=indicator>=0&&parsedRows.some(r=>/purchase|compra/i.test(String(r[indicator]||'')));if(purchaseRows)purchaseCount=found.results;}
 return {...found,purchases:purchaseCount};
}
function autoImportMetrics(){
 const ix=detectStandardColumns();const sum=idx=>idx<0?null:parsedRows.reduce((a,r)=>a+num(r[idx]),0);
 const set=(id,value)=>{if(value!==null&&$(id))$(id).value=Math.round(value*100)/100;};
 set('spend',sum(ix.spend));set('impressions',sum(ix.impressions));set('reach',sum(ix.reach));set('linkClicks',sum(ix.outboundClicks>=0?ix.outboundClicks:ix.uniqueLinkClicks));set('lpv',sum(ix.landingPageViews));set('metaRevenue',sum(ix.purchaseValue));set('addToCart',sum(ix.addToCart));set('checkouts',sum(ix.checkouts));
 if(ix.purchases>=0){const purchases=sum(ix.purchases);set('metaPurchases',purchases);set('purchases',purchases);}
 const used=Object.entries(ix).filter(([k,v])=>v>=0).length;
 $('dataStatus').textContent='MÉTRICAS IMPORTADAS DESDE CSV';render();return {used,total:headers.length,ix};
}
function classifyHeader(h){const n=norm(h);for(const [name,re] of categoryRules)if(re.test(n))return name;return 'Otras métricas';}
function isRateOrUnitCost(h){const n=norm(h);return /%|rate|ctr|cpc|cpm|roas|cost per|frequency|average|time|ratio|porcentaje|tasa|costo por|coste por/.test(n);}
function isTextColumn(h){const n=norm(h);return /name|delivery|type|indicator|setting|starts|ends|created|edited|status|campaign|ad set|ad name|fecha|nombre|estado/.test(n);}
function formatMetric(h,v){if(!Number.isFinite(v))return String(v);const n=norm(h);if(/%|rate|ctr|porcentaje|tasa/.test(n))return `${v.toLocaleString('es-CO',{maximumFractionDigits:2})}%`;
 if(/amount spent|conversion value|cost per|budget|gasto|importe/.test(n))return currency(v);if(/roas/.test(n))return `${v.toFixed(2)}x`;return v.toLocaleString('es-CO',{maximumFractionDigits:2});}
function aggregateColumn(h,idx){const vals=parsedRows.map(r=>String(r[idx]??'').trim()).filter(v=>v!=='');if(!vals.length)return '—';if(isTextColumn(h)){const uniq=[...new Set(vals)];return uniq.length===1?uniq[0]:`${uniq.length} valores distintos`;}
 const ns=vals.map(num), total=ns.reduce((a,b)=>a+b,0), avg=total/ns.length;
 // Rate, ratio and unit-cost metrics are not additive. Show their row-level mean, clearly labelled.
 return isRateOrUnitCost(h)?`${formatMetric(h,avg)} · promedio de ${ns.length} filas`:`${formatMetric(h,total)} · total de ${ns.length} filas`;
}
function buildMetricCatalog(){
 const query=norm($('metricSearch')?.value||''),filter=$('metricCategory')?.value||'all';
 const items=headers.map((h,i)=>({h,i,cat:classifyHeader(h)})).filter(x=>(filter==='all'||x.cat===filter)&&(!query||norm(x.h).includes(query)));
 $('metricCatalogCount').textContent=`${items.length} de ${headers.length} columnas`;
 $('metricCatalog').innerHTML=items.map(({h,i,cat})=>`<article class="metric-catalog-item"><span class="metric-cat">${escapeHtml(cat)}</span><b title="${escapeHtml(h)}">${escapeHtml(h)}</b><strong>${escapeHtml(aggregateColumn(h,i))}</strong><small>${isTextColumn(h)?'Campo descriptivo / dimensión':isRateOrUnitCost(h)?'Promedio por fila; no se suma':'Total de valores de filas'}</small></article>`).join('')||'<p class="tiny-note">No hay métricas que coincidan con la búsqueda.</p>';
}
function showPreview(){const sample=parsedRows.slice(0,4);$('csvPreview').innerHTML=`<table><thead><tr>${headers.map(h=>`<th>${escapeHtml(h)}</th>`).join('')}</tr></thead><tbody>${sample.map(r=>`<tr>${headers.map((_,i)=>`<td>${escapeHtml(r[i]??'')}</td>`).join('')}</tr>`).join('')}</tbody></table>`;$('csvPreviewWrap').hidden=false;}
$('csvFile').addEventListener('change',async e=>{const file=e.target.files[0];resetCsv(false);if(!file)return;sourceFileName=file.name;$('fileName').textContent=file.name;try{const text=await file.text();const rows=parseCSV(text);if(rows.length<2)throw new Error('El archivo no contiene encabezados y filas de datos suficientes.');headers=rows[0].map((x,i)=>String(x).trim()||`Columna ${i+1}`);parsedRows=rows.slice(1).filter(r=>r.some(x=>String(x).trim()!=='' )).map(r=>headers.map((_,i)=>r[i]??''));showPreview();renderReport();buildMetricCatalog();const detected=detectStandardColumns();const detectedCount=Object.values(detected).filter(v=>v>=0).length;$('csvStatus').className='csv-status success';$('csvStatus').textContent=`Archivo leído: ${parsedRows.length} filas y ${headers.length} columnas. Se conservarán todas las columnas; ${detectedCount} campos estándar detectados para alimentar los KPIs.`;$('importCsv').disabled=false;$('clearCsv').disabled=false;}catch(err){$('csvStatus').className='csv-status error';$('csvStatus').textContent=err.message;$('importCsv').disabled=true;}});
function resetCsv(clearFile=true){parsedRows=[];headers=[];sourceFileName='';$('csvPreviewWrap').hidden=true;$('csvPreview').innerHTML='';$('reportSummary').innerHTML='';$('reportGroups').innerHTML='';$('metricCatalog').innerHTML='';$('metricCatalogCount').textContent='Sin archivo importado';$('fullReportTable').innerHTML='<p class="tiny-note">Importa un CSV para consultar todas las métricas y registros.</p>';$('reportCount').textContent='Sin archivo importado';$('importCsv').disabled=true;$('clearCsv').disabled=true;$('csvStatus').className='csv-status';$('csvStatus').textContent='Todas las columnas del CSV se conservarán, incluso si no alimentan un KPI estándar.';if(clearFile){$('csvFile').value='';$('fileName').textContent='Ningún archivo seleccionado';}}
$('clearCsv').addEventListener('click',()=>resetCsv(true));
$('importCsv').addEventListener('click',()=>{if(!parsedRows.length)return;const result=autoImportMetrics();$('csvStatus').className='csv-status success';$('csvStatus').textContent=`Importación completa: ${headers.length} de ${headers.length} columnas conservadas y ${result.used} campos estándar detectados. El catálogo muestra todas las métricas; las columnas no estándar siguen disponibles en el explorador.`;});
const reportGroups=[
 {title:'Entrega y presupuesto',fields:['Campaign delivery','Ad set budget','Ad set budget type','Amount spent (COP)','Reach','Impressions','Frequency','CPM (cost per 1,000 impressions) (COP)','Cost per 1,000 Meta Accounts reached (COP)']},
 {title:'Compras y rentabilidad publicitaria',fields:['Purchases conversion value','Purchase ROAS (return on ad spend)','Results','Result indicator','Cost per results','Purchases rate per landing page views','Average purchases conversion value [Incremental attribution all conversions]','% De Compras']},
 {title:'Checkout y carrito',fields:['Checkouts initiated','Cost per checkout initiated (COP)','% de Checkout','% de Pagos Iniciados','Adds to cart','Cost per add to cart (COP)','% De Carritos']},
 {title:'Contenido y landing',fields:['Content views','Cost per content view (COP)','% de Ver Contenido','Landing page views','Cost per landing page view (COP)','% de Visitas']},
 {title:'Clics y tráfico',fields:['Outbound clicks','Outbound CTR (click-through rate)','Cost per outbound click (COP)','Unique CTR (all)','Unique link clicks','CPC (cost per link click) (COP)']},
 {title:'Video',fields:['3-second video plays rate per impressions','Video average play time']},
 {title:'Mensajería',fields:['Messaging conversations started','Marketing messages read','Messages delivered','Marketing messages CTR','actions:onsite_conversion.messaging_conversation_replied_7d','Cost per message delivered']},
 {title:'Configuración y fechas',fields:['Reporting starts','Reporting ends','Campaign name','Date created','Date last edited','Attribution setting','Results (initial)','Results (initial) indicator']}
];
function renderReport(){
 if(!parsedRows.length)return;
 const spendIdx=findHeader(['Amount spent (COP)','Amount spent','Importe gastado']);const valueIdx=findHeader(['Purchases conversion value','Purchase conversion value']);const nameIdx=findHeader(['Campaign name','Nombre de campaña']);
 const getNum=(row,idx)=>idx<0?0:num(row[idx]);const spendTotal=parsedRows.reduce((s,r)=>s+getNum(r,spendIdx),0);const valueTotal=parsedRows.reduce((s,r)=>s+getNum(r,valueIdx),0);const withSpend=parsedRows.filter(r=>getNum(r,spendIdx)>0).length;
 $('reportSummary').innerHTML=[['Filas importadas',parsedRows.length],['Columnas conservadas',headers.length],['Filas con gasto',withSpend],['Inversión total',currency(spendTotal)],['Valor de compras',currency(valueTotal)]].map(x=>`<div class="report-stat"><span>${x[0]}</span><b>${x[1]}</b></div>`).join('');
 $('reportGroups').innerHTML=[...new Set(headers.map(classifyHeader))].map(g=>`<div class="metric-group"><h4>${escapeHtml(g)}</h4><p>${headers.filter(h=>classifyHeader(h)===g).map(h=>`<b>${escapeHtml(h)}</b>`).join(' · ')}</p></div>`).join('');
 const query=norm($('reportSearch').value),status=$('reportStatus').value;const deliveryIdx=findHeader(['Campaign delivery','Delivery']);
 const visible=parsedRows.map((r,i)=>({r,i})).filter(({r})=>{const spend=getNum(r,spendIdx),name=nameIdx>=0?String(r[nameIdx]||''):'';return(!query||norm(name).includes(query))&&(status==='all'||(status==='spend'&&spend>0)||(status==='zero'&&spend===0)||(status==='inactive'&&/inactive|not_delivering/i.test(String(r[deliveryIdx]||''))));});
 $('reportCount').textContent=`Mostrando ${visible.length} de ${parsedRows.length} filas · ${headers.length} columnas originales`;
 $('fullReportTable').innerHTML=`<table><thead><tr>${headers.map(h=>`<th title="${escapeHtml(h)}">${escapeHtml(h)}</th>`).join('')}</tr></thead><tbody>${visible.map(({r})=>`<tr>${headers.map((h,i)=>`<td title="${escapeHtml(r[i]??'')}">${escapeHtml(r[i]??'—')}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
 buildMetricCatalog();
}
$('reportSearch').addEventListener('input',renderReport);$('reportStatus').addEventListener('change',renderReport);
$('metricSearch').addEventListener('input',buildMetricCatalog);$('metricCategory').addEventListener('change',buildMetricCatalog);

render();renderCampaigns();
