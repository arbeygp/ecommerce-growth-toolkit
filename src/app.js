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
const demo={spend:980000,impressions:185000,reach:71000,linkClicks:5200,lpv:4450,metaPurchases:29,metaRevenue:5400000,addToCart:330,checkouts:122,revenue:6800000,orders:35,sessions:18200,cogs:2800000,shipping:170000,fees:136000,refunds:70000,purchases:29};
$('loadDemo').addEventListener('click',()=>{
  Object.entries(demo).forEach(([k,v])=>{const input=$(k);if(input)input.value=v;});
  $('dataStatus').textContent='DATOS DE DEMOSTRACIÓN';
  render();
  document.querySelectorAll('.nav').forEach(x=>x.classList.toggle('active',x.dataset.tab==='overview'));
  document.querySelectorAll('.tab-panel').forEach(x=>x.classList.toggle('active',x.id==='overview'));
  $('pageTitle').textContent='Resumen general';
  const button=$('loadDemo'),old=button.textContent;
  button.textContent='Demo cargada ✓';
  window.setTimeout(()=>{button.textContent=old;},2200);
});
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
$('importCsv').addEventListener('click',()=>{
 if(!parsedRows.length){
  $('csvStatus').className='csv-status error';
  $('csvStatus').textContent='Primero selecciona un archivo CSV válido.';
  return;
 }
 const result=autoImportMetrics();
 buildMetricCatalog();
 renderReport();
 $('csvStatus').className='csv-status success';
 $('csvStatus').textContent=`Importación aplicada correctamente: ${parsedRows.length} filas y ${headers.length} de ${headers.length} columnas conservadas. ${result.used} campos estándar alimentan los KPIs principales; todas las demás métricas están disponibles en el catálogo y en el reporte completo.`;
 $('reportSummary').scrollIntoView({behavior:'smooth',block:'start'});
});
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

// v1.5 interactive analysis controls
['intelLevel','intelSort'].forEach(id=>$(id)?.addEventListener('change',gosRenderExplorer));
$('intelEntitySearch')?.addEventListener('input',gosRenderExplorer);



// Growth OS v1.4: browser-local persistence + derived analytics + campaign intelligence.
const GOS_STORE_KEY='growth-os-local-v1';
const GOS_HISTORY_KEY='growth-os-history-v1';
let gosHistory=[];
function gosReadHistory(){try{const x=JSON.parse(localStorage.getItem(GOS_HISTORY_KEY)||'[]');return Array.isArray(x)?x:[];}catch(_){return[];}}
function gosWriteHistory(){try{localStorage.setItem(GOS_HISTORY_KEY,JSON.stringify(gosHistory.slice(0,8)));return true;}catch(err){return false;}}
function gosSnapshot(){return {id:`${Date.now()}-${Math.random().toString(16).slice(2,7)}`,file:sourceFileName||'Importación CSV',savedAt:new Date().toISOString(),rows:parsedRows,headers};}
function gosPersistCurrent(){
 const snap=gosSnapshot();
 try{localStorage.setItem(GOS_STORE_KEY,JSON.stringify(snap));}catch(err){
  $('csvStatus').className='csv-status error';
  $('csvStatus').textContent='La importación se procesó, pero el navegador no pudo guardar el conjunto completo. Exporta una copia CSV o libera espacio del almacenamiento local.';
  return false;
 }
 gosHistory=gosHistory.filter(x=>!(x.file===snap.file&&x.rows?.length===snap.rows.length&&x.headers?.length===snap.headers.length));
 gosHistory.unshift({id:snap.id,file:snap.file,savedAt:snap.savedAt,rowCount:snap.rows.length,columnCount:snap.headers.length,spend:gosSpendTotal(),value:gosPurchaseValueTotal()});
 gosHistory=gosHistory.slice(0,8);gosWriteHistory();gosRenderHistory();return true;
}
function gosRestoreCurrent(){
 try{const raw=localStorage.getItem(GOS_STORE_KEY);if(!raw)return false;const snap=JSON.parse(raw);if(!snap||!Array.isArray(snap.headers)||!Array.isArray(snap.rows))return false;
 headers=snap.headers;parsedRows=snap.rows;sourceFileName=snap.file||'Importación guardada';$('fileName').textContent=`${sourceFileName} · guardado local`;
 showPreview();renderReport();buildMetricCatalog();autoImportMetrics();$('csvStatus').className='csv-status success';$('csvStatus').textContent=`Datos restaurados desde este navegador: ${parsedRows.length} filas y ${headers.length} columnas. Última importación conservada localmente.`;$('clearCsv').disabled=false;$('importCsv').disabled=true;return true;
 }catch(err){return false;}
}
function gosColumn(patterns){return findHeader(patterns);}
function gosSum(idx){return idx<0?null:parsedRows.reduce((s,r)=>s+num(r[idx]),0);}
function gosSpendTotal(){const i=gosColumn(['Amount spent (COP)','Amount spent','Importe gastado']);return gosSum(i)||0;}
function gosPurchaseValueTotal(){const i=gosColumn(['Purchases conversion value','Purchase conversion value']);return gosSum(i)||0;}
function gosDerived(){
 const ix=detectStandardColumns();
 const spend=gosSum(ix.spend)||0, impressions=gosSum(ix.impressions)||0, reach=gosSum(ix.reach)||0;
 const clicks=gosSum(ix.outboundClicks>=0?ix.outboundClicks:ix.uniqueLinkClicks)||0;
 const lpv=gosSum(ix.landingPageViews)||0, carts=gosSum(ix.addToCart)||0, checkouts=gosSum(ix.checkouts)||0;
 const purchases=gosSum(ix.purchases)||0, value=gosSum(ix.purchaseValue)||0;
 return {spend,impressions,reach,clicks,lpv,carts,checkouts,purchases,value,cpm:div(spend*1000,impressions),cpc:div(spend,clicks),ctr:div(clicks,impressions),frequency:div(impressions,reach),cplpv:div(spend,lpv),costCart:div(spend,carts),costCheckout:div(spend,checkouts),cpa:div(spend,purchases),roas:div(value,spend),lpvRate:div(lpv,clicks),cartRate:div(carts,lpv),checkoutRate:div(checkouts,carts),purchaseRate:div(purchases,checkouts)};
}
function gosMetricCard(label,value,detail){return `<article class="intel-kpi"><span>${escapeHtml(label)}</span><strong>${escapeHtml(value)}</strong><small>${escapeHtml(detail)}</small></article>`;}
function gosInsight(kind,title,body){return `<article class="insight-item ${kind}"><b>${escapeHtml(title)}</b><p>${escapeHtml(body)}</p></article>`;}
function gosRenderCampaigns(){
 if(!$('intelCampaigns'))return;
 const nameIdx=gosColumn(['Campaign name','Nombre de campaña']);if(nameIdx<0){$('intelCampaigns').innerHTML='<p class="tiny-note">No se encontró una columna de nombre de campaña. Importa un CSV a nivel campaña o con Campaign name.</p>';return;}
 const ix=detectStandardColumns(),map=new Map();
 parsedRows.forEach(r=>{const name=String(r[nameIdx]||'Sin nombre').trim()||'Sin nombre';if(!map.has(name))map.set(name,{name,spend:0,purchases:0,value:0,rows:0});const c=map.get(name);c.spend+=ix.spend>=0?num(r[ix.spend]):0;c.purchases+=ix.purchases>=0?num(r[ix.purchases]):0;c.value+=ix.purchaseValue>=0?num(r[ix.purchaseValue]):0;c.rows++;});
 const list=[...map.values()].sort((a,b)=>b.spend-a.spend);
 $('intelCampaigns').innerHTML=`<table><thead><tr><th>Campaña</th><th>Gasto</th><th>Compras</th><th>Valor</th><th>CPA</th><th>ROAS</th></tr></thead><tbody>${list.map(c=>`<tr><td>${escapeHtml(c.name)}</td><td>${currency(c.spend)}</td><td>${c.purchases.toLocaleString('es-CO')}</td><td>${currency(c.value)}</td><td>${currency(div(c.spend,c.purchases))}</td><td><b class="${div(c.value,c.spend)>=2?'good':'warn'}">${mult(div(c.value,c.spend))}</b></td></tr>`).join('')}</tbody></table>`;
}

function gosFindLevelColumn(level){
 if(level==='ad') return gosColumn(['Ad name','Nombre del anuncio','Ad']);
 if(level==='adset') return gosColumn(['Ad set name','Ad set','Nombre del conjunto de anuncios','Conjunto de anuncios']);
 return gosColumn(['Campaign name','Nombre de campaña','Campaign']);
}
function gosGroupRows(level){
 const nameIdx=gosFindLevelColumn(level),ix=detectStandardColumns();
 if(nameIdx<0)return {nameIdx,items:[]};
 const map=new Map();
 parsedRows.forEach(row=>{
  const name=String(row[nameIdx]||'Sin nombre').trim()||'Sin nombre';
  if(!map.has(name))map.set(name,{name,spend:0,purchases:0,value:0,impressions:0,clicks:0,reach:0,lpv:0,carts:0,checkouts:0,rows:0});
  const g=map.get(name);
  const add=(key,idx)=>{if(idx>=0)g[key]+=num(row[idx]);};
  add('spend',ix.spend);add('impressions',ix.impressions);add('reach',ix.reach);
  add('clicks',ix.outboundClicks>=0?ix.outboundClicks:ix.uniqueLinkClicks);
  add('lpv',ix.landingPageViews);add('carts',ix.addToCart);add('checkouts',ix.checkouts);
  if(ix.purchases>=0){
   if(ix.purchases===ix.results&&ix.resultIndicator>=0&&!/purchase|compra/i.test(String(row[ix.resultIndicator]||''))){}
   else g.purchases+=num(row[ix.purchases]);
  }
  add('value',ix.purchaseValue);g.rows++;
 });
 return {nameIdx,items:[...map.values()].map(g=>({...g,cpa:div(g.spend,g.purchases),roas:div(g.value,g.spend),ctr:div(g.clicks,g.impressions),cpc:div(g.spend,g.clicks)}))};
}
function gosRenderSpendChart(){
 const groups=gosGroupRows('campaign').items.filter(x=>x.spend>0).sort((a,b)=>b.spend-a.spend).slice(0,8);
 if(!groups.length){$('intelSpendChart').innerHTML='<p class="tiny-note">No hay campañas con inversión disponible.</p>';return;}
 const max=Math.max(...groups.map(x=>Math.max(x.spend,x.value)),1);
 $('intelSpendChart').innerHTML=groups.map(g=>`<div class="intel-chart-row"><div class="intel-chart-label" title="${escapeHtml(g.name)}">${escapeHtml(g.name)}</div><div class="intel-chart-bars"><div class="intel-bar spend" style="width:${Math.max(2,g.spend/max*100)}%"></div><div class="intel-bar revenue" style="width:${Math.max(0,g.value/max*100)}%"></div></div><div class="intel-chart-values"><b>${currency(g.spend)}</b><span>${currency(g.value)}</span></div></div>`).join('')+'<div class="intel-chart-legend"><span><i class="spend"></i> Inversión</span><span><i class="revenue"></i> Valor atribuido</span></div>';
}
function gosRenderExplorer(){
 const level=$('intelLevel')?.value||'campaign',query=norm($('intelEntitySearch')?.value||''),sort=$('intelSort')?.value||'spend';
 const {nameIdx,items}=gosGroupRows(level);
 const labels={campaign:'campañas',adset:'conjuntos de anuncios',ad:'anuncios'};
 if(nameIdx<0){
  const expected=level==='ad'?'Ad name':level==='adset'?'Ad set name':'Campaign name';
  $('intelExplorerSummary').innerHTML='';
  $('intelExplorerTable').innerHTML=`<p class="tiny-note">No se encontró la columna <b>${expected}</b>. Importa un reporte con ese nivel de desglose para activar esta vista.</p>`;
  return;
 }
 const filtered=items.filter(x=>!query||norm(x.name).includes(query)).sort((a,b)=>sort==='cpa'?(a.cpa||Infinity)-(b.cpa||Infinity):(b[sort]||0)-(a[sort]||0));
 const totalSpend=filtered.reduce((s,x)=>s+x.spend,0),totalPurchases=filtered.reduce((s,x)=>s+x.purchases,0),totalValue=filtered.reduce((s,x)=>s+x.value,0);
 $('intelExplorerSummary').innerHTML=[['Elementos',filtered.length],['Inversión',currency(totalSpend)],['Compras',totalPurchases.toLocaleString('es-CO')],['ROAS combinado',mult(div(totalValue,totalSpend))]].map(x=>`<div class="explorer-stat"><span>${x[0]}</span><b>${x[1]}</b></div>`).join('');
 $('intelExplorerTable').innerHTML=`<table><thead><tr><th>${labels[level].slice(0,-1).toUpperCase()}</th><th>Gasto</th><th>Compras</th><th>Valor atribuido</th><th>CPA</th><th>ROAS</th><th>CTR</th><th>Filas</th></tr></thead><tbody>${filtered.map(g=>`<tr><td class="entity-cell" title="${escapeHtml(g.name)}">${escapeHtml(g.name)}</td><td>${currency(g.spend)}</td><td>${g.purchases.toLocaleString('es-CO')}</td><td>${currency(g.value)}</td><td>${currency(g.cpa)}</td><td><b class="${g.roas>=2?'good':g.roas>0?'warn':'bad'}">${mult(g.roas)}</b></td><td>${pct(g.ctr)}</td><td>${g.rows}</td></tr>`).join('')||'<tr><td colspan="8">No hay resultados para este filtro.</td></tr>'}</tbody></table>`;
}
function gosRenderRankings(){
 const ads=gosGroupRows('ad').items;
 const top=$('intelTopAds'),review=$('intelReviewItems');
 if(!ads.length){top.innerHTML='<p class="tiny-note">El CSV no incluye Ad name. Importa un reporte a nivel anuncio para ver este ranking.</p>';review.innerHTML='<p class="tiny-note">Se necesita el nombre del anuncio para identificar oportunidades a este nivel.</p>';return;}
 const winners=[...ads].filter(x=>x.spend>0&&x.purchases>0).sort((a,b)=>b.roas-a.roas).slice(0,6);
 const waste=[...ads].filter(x=>x.spend>0&&x.purchases===0).sort((a,b)=>b.spend-a.spend).slice(0,6);
 const table=arr=>arr.length?`<table><thead><tr><th>Anuncio</th><th>Gasto</th><th>Compras</th><th>ROAS</th></tr></thead><tbody>${arr.map(x=>`<tr><td class="entity-cell" title="${escapeHtml(x.name)}">${escapeHtml(x.name)}</td><td>${currency(x.spend)}</td><td>${x.purchases}</td><td><b class="${x.roas>=2?'good':'warn'}">${mult(x.roas)}</b></td></tr>`).join('')}</tbody></table>`:'<p class="tiny-note">No hay elementos que cumplan estos criterios en el archivo.</p>';
 top.innerHTML=table(winners);review.innerHTML=table(waste);
}
function gosRenderQuality(){
 const ix=detectStandardColumns(),found=Object.values(ix).filter(v=>v>=0).length,unique=headers.length;
 const dateStart=gosColumn(['Reporting starts','Fecha de inicio del informe']),dateEnd=gosColumn(['Reporting ends','Fecha de finalización del informe']);
 $('intelDataQuality').textContent=`${Math.round(found/Math.max(1,unique)*100)}% campos estándar`;
 $('intelDataQualityNote').textContent=`${found} correspondencias detectadas · ${unique} columnas conservadas`;
 $('intelPeriodLabel').textContent=dateStart>=0&&dateEnd>=0?`${parsedRows[0]?.[dateStart]||'—'} a ${parsedRows[0]?.[dateEnd]||'—'}`:'Periodo no identificado';
 const hasAd=gosFindLevelColumn('ad')>=0,hasSet=gosFindLevelColumn('adset')>=0;
 $('intelGranularity').textContent=hasAd?'Anuncio':hasSet?'Conjunto / campaña':'Campaña / sin identificar';
}

function gosRenderIntelligence(){
 const empty=$('intelEmpty');if(!parsedRows.length){empty.hidden=false;$('intelKpis').innerHTML='';$('intelInsights').innerHTML='';$('intelCampaigns').innerHTML='<p class="tiny-note">Sin datos importados.</p>';return;}
 empty.hidden=true;const d=gosDerived();gosRenderQuality();gosRenderSpendChart();gosRenderExplorer();gosRenderRankings();
 $('intelKpis').innerHTML=[gosMetricCard('CPM',currency(d.cpm),'Inversión / impresiones × 1.000'),gosMetricCard('CTR enlace',pct(d.ctr),'Clics enlace / impresiones'),gosMetricCard('CPC enlace',currency(d.cpc),'Inversión / clics enlace'),gosMetricCard('Frecuencia',d.frequency.toFixed(2),'Impresiones / alcance'),gosMetricCard('CPA',currency(d.cpa),'Inversión / compras'),gosMetricCard('ROAS',mult(d.roas),'Valor de compras / inversión'),gosMetricCard('Landing rate',pct(d.lpvRate),'Landing views / clics'),gosMetricCard('Checkout → compra',pct(d.purchaseRate),'Compras / inicios de pago')].join('');
 const insights=[];
 if(d.spend<=0)insights.push(gosInsight('neutral','Sin inversión detectable','No se encontró gasto mayor que cero. Verifica la columna Amount spent y la moneda.'));
 else {
  if(d.ctr>0&&d.ctr<.01)insights.push(gosInsight('warning','CTR de enlace inferior al 1%','La proporción de clics sobre impresiones es baja. Revisa audiencia, propuesta creativa y relevancia del anuncio.'));
  if(d.frequency>=3)insights.push(gosInsight('warning','Frecuencia elevada','La frecuencia agregada es igual o superior a 3. Comprueba fatiga creativa por anuncio y periodo antes de pausar.'));
  if(d.roas>0&&d.roas<1)insights.push(gosInsight('warning','ROAS inferior a 1.0x','El valor de compra atribuido es inferior al gasto publicitario. Contrasta atribución, margen y ventas de tienda.'));
  if(d.lpvRate>0&&d.lpvRate<.7)insights.push(gosInsight('warning','Pérdida entre clic y landing','Menos del 70% de clics llega a una landing view. Revisa velocidad, redirecciones y calidad del tráfico.'));
  if(d.cartRate>0&&d.cartRate<.05)insights.push(gosInsight('neutral','Baja progresión a carrito','Menos del 5% de landing views termina en añadir al carrito. Revisa precio, ficha de producto, oferta y confianza.'));
  if(d.purchaseRate>0&&d.purchaseRate<.25)insights.push(gosInsight('neutral','Fricción entre checkout y compra','Menos del 25% de inicios de pago termina en compra. Revisa costos de envío, medios de pago y errores de checkout.'));
  if(!insights.length)insights.push(gosInsight('good','No se detectan alertas con las reglas actuales','Los indicadores disponibles no cruzan los umbrales básicos configurados. Esto no sustituye el análisis de rentabilidad ni la comparación histórica.'));
 }
 insights.push(gosInsight('neutral','Alcance de este diagnóstico','Las alertas son reglas orientativas sobre totales importados. Para evitar conclusiones engañosas, analiza frecuencia y tasas también por campaña/anuncio y con el mismo nivel de reporte.'));
 $('intelInsights').innerHTML=insights.join('');gosRenderCampaigns();
}
function gosRenderHistory(){
 if(!$('localHistory'))return;if(!gosHistory.length){$('localHistory').innerHTML='<p class="tiny-note">Todavía no hay importaciones guardadas en este navegador.</p>';return;}
 $('localHistory').innerHTML=`<table class="history-table"><thead><tr><th>Archivo</th><th>Fecha de guardado</th><th>Filas</th><th>Columnas</th><th>Inversión</th><th>Valor compras</th></tr></thead><tbody>${gosHistory.map(h=>`<tr><td>${escapeHtml(h.file)}</td><td>${new Date(h.savedAt).toLocaleString('es-CO')}</td><td>${h.rowCount}</td><td>${h.columnCount}</td><td>${currency(h.spend||0)}</td><td>${currency(h.value||0)}</td></tr>`).join('')}</tbody></table>`;
}
// Persist only after the user confirms the import; previewing a file does not overwrite saved data.
$('importCsv').addEventListener('click',()=>{if(parsedRows.length){const ok=gosPersistCurrent();gosRenderIntelligence();if(!ok)return;$('csvStatus').textContent+=` · Guardado local en este navegador.`;}});
$('clearLocalHistory').addEventListener('click',()=>{if(!confirm('¿Borrar el historial y los datos guardados localmente en este navegador? Esta acción no se puede deshacer.'))return;localStorage.removeItem(GOS_STORE_KEY);localStorage.removeItem(GOS_HISTORY_KEY);gosHistory=[];gosRenderHistory();$('csvStatus').textContent='Historial local eliminado. El archivo actualmente abierto no se ha borrado de la pantalla.';});
// Re-run intelligence whenever the user visits its section.
const gosOriginalNav=[...document.querySelectorAll('.nav')];gosOriginalNav.forEach(btn=>btn.addEventListener('click',()=>{if(btn.dataset.tab==='intelligence')gosRenderIntelligence();}));
// Restore the most recent confirmed import on refresh/revisit.
gosHistory=gosReadHistory();gosRenderHistory();if(gosRestoreCurrent())gosRenderIntelligence();

$('downloadBackup').addEventListener('click',()=>{
 const raw=localStorage.getItem(GOS_STORE_KEY);if(!raw){$('csvStatus').className='csv-status error';$('csvStatus').textContent='Todavía no hay datos guardados para respaldar.';return;}
 const payload={product:'Growth OS',version:'1.5.0',exportedAt:new Date().toISOString(),dataset:JSON.parse(raw),history:gosHistory};
 const blob=new Blob([JSON.stringify(payload,null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='growth-os-local-backup.json';a.click();URL.revokeObjectURL(url);
});
$('restoreBackup').addEventListener('change',async e=>{
 const file=e.target.files?.[0];if(!file)return;try{const payload=JSON.parse(await file.text()),snap=payload.dataset||payload;
 if(!Array.isArray(snap.headers)||!Array.isArray(snap.rows)||!snap.headers.length)throw new Error('El archivo no contiene un respaldo válido de Growth OS.');
 localStorage.setItem(GOS_STORE_KEY,JSON.stringify(snap));headers=snap.headers;parsedRows=snap.rows;sourceFileName=snap.file||file.name;gosHistory=Array.isArray(payload.history)?payload.history:gosHistory;gosWriteHistory();
 showPreview();renderReport();buildMetricCatalog();autoImportMetrics();$('fileName').textContent=`${sourceFileName} · respaldo restaurado`;$('csvStatus').className='csv-status success';$('csvStatus').textContent=`Respaldo restaurado: ${parsedRows.length} filas y ${headers.length} columnas.`;$('clearCsv').disabled=false;gosRenderHistory();gosRenderIntelligence();
 }catch(err){$('csvStatus').className='csv-status error';$('csvStatus').textContent=err.message||'No fue posible restaurar el respaldo.';}finally{e.target.value='';}
});


/* Growth OS v1.7.1 — centrally configured Supabase account/workspace. */
let gosSupabase = null;
let gosCloudUser = null;
let gosOrganizations = [];
let gosStores = [];
const GOS_APP_VERSION = '1.8.3';

function gosCloudFeedback(message, kind='') {
  for (const id of ['cloudFeedback','accountAuthFeedback']) {
    const el = $(id);
    if (el) {
      el.textContent = message;
      el.className = 'csv-status' + (kind ? ' ' + kind : '');
    }
  }
}
function gosCloudConfigRead() {
  const config = window.GROWTH_OS_SUPABASE_CONFIG || {};
  if (config.url && config.publishableKey) {
    return {url: config.url, key: config.publishableKey};
  }
  // Backward-compatible fallback for older installations.
  try {
    const legacy = JSON.parse(localStorage.getItem('growth_os_cloud_config_v1') || 'null');
    if (legacy?.url && legacy?.key) return legacy;
  } catch {}
  return null;
}
function gosCloudSetStatus(text, connected=false) {
  const pill = $('cloudConnectionPill');
  if (pill) {
    pill.textContent = text;
    pill.classList.toggle('cloud-connected', connected);
    pill.classList.toggle('api-state', !connected);
  }
  const footer = $('backendStatus');
  if (footer) footer.innerHTML = '<span class="status-dot"></span> ' + (connected ? 'Supabase cloud' : 'Modo local · Cloud pendiente');
  gosRenderAccountControls();
}
function gosCloudClient(url, key) {
  if (!window.supabase?.createClient) throw new Error('No se pudo cargar Supabase JS. Revisa tu conexión a internet.');
  return window.supabase.createClient(url,key,{
    auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}
  });
}
function gosRenderAccountControls() {
  const signedIn = Boolean(gosCloudUser);
  const email = $('accountEmail');
  const identity = $('accountIdentity');
  const signIn = $('globalSignIn');
  const signUp = $('globalSignUp');
  const signOut = $('globalSignOut');
  if (email) email.textContent = signedIn ? (gosCloudUser.email || 'Sesión autenticada') : 'Sin sesión activa';
  if (identity) identity.classList.toggle('account-is-connected',signedIn);
  if (signIn) signIn.hidden = signedIn;
  if (signUp) signUp.hidden = signedIn;
  if (signOut) signOut.hidden = !signedIn;
}
function gosShowAccountAuth(mode='signin') {
  if (gosCloudUser) return;
  const panel = $('accountAuthPanel');
  if (!panel) return;
  panel.hidden = false;
  $('accountAuthTitle').textContent = mode === 'signup' ? 'Crea tu cuenta de Growth OS' : 'Inicia sesión en Growth OS';
  $('accountAuthDescription').textContent = mode === 'signup'
    ? 'Regístrate con tu correo electrónico y una contraseña segura.'
    : 'Accede con el correo y la contraseña de tu cuenta.';
  $('accountAuthEmail')?.focus();
  panel.scrollIntoView({behavior:'smooth',block:'center'});
}
function gosCloudClientRedirect() {
  return window.location.origin + '/';
}
async function gosCloudInit() {
  const saved = gosCloudConfigRead();
  if (!saved?.url || !saved?.key) {
    gosCloudSetStatus('Configuración de nube incompleta');
    $('cloudAuthMessage').textContent = 'La conexión central de Supabase necesita configuración administrativa.';
    gosCloudFeedback('No se encontró la configuración pública de Supabase. Contacta al administrador.');
    return;
  }
  try {
    gosSupabase = gosCloudClient(saved.url,saved.key);
    const {data:{session},error} = await gosSupabase.auth.getSession();
    if (error) throw error;
    if (session?.user) {
      gosCloudUser = session.user;
      await gosCloudLoadWorkspace();
    } else {
      gosCloudUser = null;
      $('cloudWorkspacePanel').hidden = true;
      $('cloudWorkspaceTitle').textContent = 'Workspace de Growth OS';
      $('cloudAuthMessage').textContent = 'Inicia sesión o crea una cuenta para administrar tus organizaciones y tiendas.';
      gosCloudSetStatus('Supabase listo · Inicia sesión');
      gosCloudFeedback('Supabase está configurado. Puedes iniciar sesión o crear tu cuenta desde la parte superior.');
    }
  } catch (err) {
    gosCloudSetStatus('Error de conexión');
    gosCloudFeedback(err.message || 'No fue posible conectar con Supabase.','error');
  }
}
async function gosCloudAuth(mode) {
  if (!gosSupabase) {
    gosCloudFeedback('Estamos conectando con Supabase. Recarga la página e inténtalo de nuevo.','error');
    return;
  }
  const email = $('accountAuthEmail').value.trim();
  const password = $('accountAuthPassword').value;
  if (!email || password.length < 8) {
    gosCloudFeedback('Ingresa un correo válido y una contraseña de al menos 8 caracteres.','error');
    return;
  }
  const buttons = [$('accountLogin'),$('accountRegister')].filter(Boolean);
  buttons.forEach(button=>button.disabled=true);
  try {
    const result = mode === 'signup'
      ? await gosSupabase.auth.signUp({
          email,
          password,
          options:{emailRedirectTo:gosCloudClientRedirect()}
        })
      : await gosSupabase.auth.signInWithPassword({email,password});
    if (result.error) {
      gosCloudFeedback(result.error.message,'error');
      return;
    }
    if (mode === 'signup' && !result.data.session) {
      gosCloudFeedback('Cuenta creada. Confirma tu correo desde el enlace que te enviamos y luego inicia sesión.','success');
      $('accountAuthPassword').value='';
      $('accountAuthTitle').textContent='Confirma tu correo';
      $('accountAuthDescription').textContent='Después de confirmar el correo, vuelve aquí e inicia sesión.';
      return;
    }
    gosCloudUser = result.data.user || result.data.session?.user || null;
    if (gosCloudUser) await gosCloudLoadWorkspace();
  } catch (err) {
    gosCloudFeedback(err.message || 'No fue posible completar la autenticación.','error');
  } finally {
    buttons.forEach(button=>button.disabled=false);
  }
}
async function gosCloudLoadWorkspace() {
  if (!gosSupabase || !gosCloudUser) return;
  gosRenderAccountControls();
  $('accountAuthPanel').hidden=true;
  $('cloudWorkspacePanel').hidden=false;
  $('cloudWorkspaceTitle').textContent=gosCloudUser.email || 'Workspace';
  $('cloudAuthMessage').textContent='Sesión autenticada. Administra tus organizaciones y tiendas.';
  const {data:members,error}=await gosSupabase.from('organization_members')
    .select('organization_id,role,organizations(id,name,slug)')
    .eq('user_id',gosCloudUser.id);
  if (error) {
    gosCloudFeedback('La sesión está activa, pero no se pudieron cargar organizaciones. Verifica migraciones y RLS: '+error.message,'error');
    gosCloudSetStatus('Autenticado · Falta configurar BD');
    return;
  }
  gosOrganizations=(members||[]).map(x=>({...x.organizations,role:x.role})).filter(x=>x.id);
  const select=$('cloudOrganization');
  select.innerHTML='<option value="">Selecciona organización</option>'+
    gosOrganizations.map(o=>'<option value="'+escapeHtml(o.id)+'">'+escapeHtml(o.name)+' · '+escapeHtml(o.role)+'</option>').join('');
  gosCloudSetStatus('Supabase conectado',true);
  gosCloudFeedback('Autenticado correctamente. '+gosOrganizations.length+' workspace(s) disponibles.','success');
  if (gosOrganizations.length) {
    select.value=gosOrganizations[0].id;
    await gosCloudLoadStores();
  } else {
    $('cloudStore').innerHTML='<option value="">Primero registra una tienda</option>';
    $('cloudAuthMessage').textContent='Tu cuenta está lista. Crea tu primer workspace para comenzar.';
  }
}
async function gosCloudCreateOrganization() {
  if (!gosSupabase || !gosCloudUser) {
    gosCloudFeedback('Inicia sesión para crear una organización.','error');
    return;
  }
  const name=$('newOrganizationName').value.trim();
  if (!name) {
    gosCloudFeedback('Escribe el nombre de la organización.','error');
    return;
  }
  const button=$('createOrganization');
  if (button) button.disabled=true;
  try {
    const {data,error}=await gosSupabase.functions.invoke('create-organization',{body:{name}});
    if (error) {
      let detail=error.message || 'Error desconocido';
      try {
        const response=error.context;
        if (response && typeof response.clone==='function') {
          const payload=await response.clone().json();
          const serverDetail=[payload?.error,payload?.details].filter(Boolean).join(' — ');
          if (serverDetail) detail=serverDetail;
        }
      } catch {
        // Preserve the SDK error when the server response is not JSON.
      }
      gosCloudFeedback('No se pudo crear el workspace: '+detail,'error');
      return;
    }
    $('newOrganizationName').value='';
    await gosCloudLoadWorkspace();
    if (data?.organization?.name) {
      gosCloudFeedback('Workspace "'+data.organization.name+'" creado correctamente.','success');
    }
  } catch (err) {
    gosCloudFeedback(err.message || 'No fue posible crear el workspace.','error');
  } finally {
    if (button) button.disabled=false;
  }
}
async function gosCloudLoadStores() {
  const orgId=$('cloudOrganization').value;
  if (!orgId || !gosSupabase) return;
  const {data,error}=await gosSupabase.from('stores')
    .select('id,name,platform,market_code,currency_code').eq('organization_id',orgId).order('name');
  if (error) {
    gosCloudFeedback('No fue posible cargar tiendas: '+error.message,'error');
    return;
  }
  gosStores=data||[];
  $('cloudStore').innerHTML='<option value="">Todas las tiendas</option>'+
    gosStores.map(s=>'<option value="'+escapeHtml(s.id)+'">'+escapeHtml(s.name)+' · '+escapeHtml(s.market_code)+'</option>').join('');
  const {data:connections,error:connectionError}=await gosSupabase.from('integration_directory')
    .select('provider,status,last_synced_at').eq('organization_id',orgId);
  if (!connectionError) gosCloudRenderProviderStatus(connections||[]);
}
function gosCloudRenderProviderStatus(connections) {
  const byProvider=new Map(connections.map(c=>[c.provider,c]));
  document.querySelectorAll('[data-api-status]').forEach(state=>{
    const entry=byProvider.get(state.dataset.apiStatus);
    state.textContent=entry?.status==='connected'?'API autorizada':
      entry?.status==='error'?'Error de conexión':
      entry?.status==='expired'?'Token vencido':
      entry?.status==='pending'?'Autorización pendiente':'OAuth disponible';
    state.className='integration-state '+(entry?.status==='connected'?'cloud-connected':'api-state');
  });
  document.querySelectorAll('[data-api-provider]').forEach(button=>{
    const entry=byProvider.get(button.dataset.apiProvider);
    button.disabled=entry?.status==='connected';
    button.textContent=entry?.status==='connected'?'API autorizada':'Conectar API';
  });
}
async function gosCloudSignOut() {
  if (!gosSupabase) return;
  const {error}=await gosSupabase.auth.signOut();
  if (error) {
    gosCloudFeedback(error.message,'error');
    return;
  }
  gosCloudUser=null;
  gosOrganizations=[];
  gosStores=[];
  $('cloudWorkspacePanel').hidden=true;
  $('accountAuthPanel').hidden=true;
  $('cloudWorkspaceTitle').textContent='Workspace de Growth OS';
  $('cloudAuthMessage').textContent='Inicia sesión o crea una cuenta para administrar tus organizaciones y tiendas.';
  gosCloudSetStatus('Supabase listo · Sin sesión');
  gosCloudFeedback('Sesión cerrada correctamente. Tus importaciones locales se conservaron.','success');
}
$('accountLogin')?.addEventListener('click',()=>gosCloudAuth('signin'));
$('accountRegister')?.addEventListener('click',()=>gosCloudAuth('signup'));
$('accountAuthClose')?.addEventListener('click',()=>{$('accountAuthPanel').hidden=true;});
$('globalSignIn')?.addEventListener('click',()=>gosShowAccountAuth('signin'));
$('globalSignUp')?.addEventListener('click',()=>gosShowAccountAuth('signup'));
$('globalSignOut')?.addEventListener('click',gosCloudSignOut);
$('createOrganization')?.addEventListener('click',gosCloudCreateOrganization);
$('createStore')?.addEventListener('click',gosCloudCreateStore);
$('cloudOrganization')?.addEventListener('change',gosCloudLoadStores);
$('refreshCloudData')?.addEventListener('click',gosCloudLoadWorkspace);

async function gosCloudCreateStore() {
  if (!gosSupabase || !gosCloudUser) {
    gosCloudFeedback('Inicia sesión para registrar una tienda.','error');
    return;
  }
  const orgId=$('cloudOrganization').value;
  const name=$('newStoreName').value.trim();
  if (!orgId || !name) {
    gosCloudFeedback('Selecciona un workspace e indica el nombre de la tienda.','error');
    return;
  }
  const payload={
    organization_id:orgId,
    name,
    platform:$('newStorePlatform').value,
    domain:$('newStoreDomain').value.trim() || null,
    market_code:$('newStoreMarket').value,
    currency_code:$('newStoreCurrency').value,
    timezone:$('settingTimezone')?.value || 'America/Bogota'
  };
  const button=$('createStore');
  if (button) button.disabled=true;
  try {
    const {error}=await gosSupabase.from('stores').insert(payload);
    if (error) {
      gosCloudFeedback('No se pudo registrar la tienda: '+error.message,'error');
      return;
    }
    $('newStoreName').value='';
    $('newStoreDomain').value='';
    await gosCloudLoadStores();
    gosCloudFeedback('Tienda registrada correctamente.','success');
  } catch (err) {
    gosCloudFeedback(err.message || 'No fue posible registrar la tienda.','error');
  } finally {
    if (button) button.disabled=false;
  }
}

document.querySelectorAll('[data-provider]').forEach(button=>button.addEventListener('click',()=>{
  const provider=button.dataset.provider;
  $('sourcePlatform').value=provider==='google_ads'?'google':provider;
  const labels={meta:'Meta Ads',google:'Google Ads',ga4:'Google Analytics 4',shopify:'Shopify',woocommerce:'WooCommerce',tiktok:'TikTok Ads',pinterest:'Pinterest Ads',linkedin:'LinkedIn Ads',xads:'X Ads'};
  $('sourceHint').textContent='Importa un informe exportado desde '+(labels[provider]||provider)+'. La importación local sigue disponible.';
  document.querySelector('[data-tab="meta"]').click();
  $('csvFile').click();
}));
gosRenderAccountControls();
function gosHandleOAuthReturn() {
  const url=new URL(window.location.href);
  const status=url.searchParams.get('oauth');
  const provider=url.searchParams.get('provider');
  if(!status)return;
  const labels={meta:'Meta Ads',google_ads:'Google Ads',ga4:'Google Analytics 4',linkedin:'LinkedIn Ads',pinterest:'Pinterest Ads'};
  if(status==='connected')gosCloudFeedback((labels[provider]||provider)+' autorizada correctamente. El conector de descarga de métricas se implementará en la siguiente fase.','success');
  else gosCloudFeedback('No se completó la autorización de '+(labels[provider]||provider)+'. Código: '+(url.searchParams.get('reason')||'oauth_error'),'error');
  ['oauth','provider','reason'].forEach(key=>url.searchParams.delete(key));
  window.history.replaceState({},document.title,url.pathname+url.search+url.hash);
}
async function gosCloudStartOAuth(provider) {
  if(!gosSupabase||!gosCloudUser){gosCloudFeedback('Inicia sesión antes de conectar una plataforma.','error');gosShowAccountAuth('signin');return;}
  const organizationId=$('cloudOrganization')?.value;
  if(!organizationId){gosCloudFeedback('Primero crea o selecciona un workspace.','error');$('cloudConsole')?.scrollIntoView({behavior:'smooth',block:'center'});return;}
  const storeId=$('cloudStore')?.value||null;
  const button=document.querySelector('[data-api-provider="'+provider+'"]');
  if(button){button.disabled=true;button.textContent='Conectando…';}
  try {
    const {data,error}=await gosSupabase.functions.invoke('oauth-start',{body:{provider,organization_id:organizationId,store_id:storeId}});
    if(error){
      let message=error.message||'No fue posible iniciar OAuth.';
      try{const payload=await error.context?.json?.();if(payload?.error)message=payload.error;}catch{}
      gosCloudFeedback(message,'error');return;
    }
    if(!data?.authorize_url){gosCloudFeedback(data?.error||'No se recibió la URL de autorización.','error');return;}
    window.location.assign(data.authorize_url);
  } catch(err) {
    gosCloudFeedback(err.message||'No fue posible iniciar la conexión API.','error');
  } finally {
    if(button){button.disabled=false;button.textContent='Conectar API';}
  }
}
document.querySelectorAll('[data-api-provider]').forEach(button=>{
  button.addEventListener('click',()=>gosCloudStartOAuth(button.dataset.apiProvider));
});
gosHandleOAuthReturn();
gosCloudInit();

$('goImport')?.addEventListener('click',()=>{
  document.querySelector('[data-tab="meta"]')?.click();
  $('csvFile')?.click();
});

/* Release checker: fetches version.json without cache and preserves auth/local data on refresh. */
async function gosCheckForAppUpdates() {
  try {
    const response=await fetch('version.json?check='+Date.now(),{cache:'no-store'});
    if (!response.ok) return;
    const latest=await response.json();
    if (!latest.version || latest.version===GOS_APP_VERSION) return;
    const versionEl=$('appUpdateVersion');
    const notice=$('appUpdateNotice');
    if (versionEl) versionEl.textContent=latest.version;
    if (notice) notice.hidden=false;
    $('applyAppUpdate')?.addEventListener('click',()=>{
      const url=new URL(window.location.href);
      url.searchParams.set('appVersion',latest.version);
      url.searchParams.set('refresh',String(Date.now()));
      window.location.replace(url.toString());
    },{once:true});
  } catch {
    // Version checking is optional; offline/blocked requests must not break the app.
  }
}
gosCheckForAppUpdates();
window.setInterval(gosCheckForAppUpdates, 5 * 60 * 1000);
document.addEventListener('visibilitychange',()=>{
  if (!document.hidden) gosCheckForAppUpdates();
});
