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

// CSV import: delimiter detection, quoted-field parser, header aliases and user-adjustable mapping.
let parsedRows=[], headers=[], mapping={};
const fieldDefs=[
 ['spend','Inversión',['amount spent','amount spent (cop)','amount spent (usd)','spend','spent','gasto','importe gastado','importe','inversión','inversion']],
 ['impressions','Impresiones',['impressions','impresiones']],
 ['reach','Alcance',['reach','alcance']],
 ['linkClicks','Clics en enlace',['link clicks','inline link clicks','clics en el enlace','clics en enlace','clics en el link','link click']],
 ['lpv','Visitas landing',['landing page views','website landing page views','visitas a la página de destino','visitas a pagina de destino','vistas de la página de destino','vistas pagina destino']],
 ['metaPurchases','Compras',['website purchases','purchases','purchase','compras','compras en el sitio web','conversiones de compra']],
 ['metaRevenue','Valor compras',['website purchase conversion value','purchase conversion value','purchases conversion value','valor de conversión de compras','valor de conversion de compras','valor de conversión de compra','valor de conversion de compra']],
 ['addToCart','Añadir carrito',['adds to cart','add to cart','website adds to cart','agregados al carrito','añadidos al carrito','adiciones al carrito']],
 ['checkouts','Inicios pago',['checkouts initiated','initiated checkouts','website checkouts initiated','pagos iniciados','inicios de pago','iniciaron el pago']]
];
function norm(s){return String(s??'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[_-]/g,' ').replace(/\s+/g,' ').trim();}
function detectDelimiter(line){const counts=[ [',',(line.match(/,/g)||[]).length],[';',(line.match(/;/g)||[]).length],['\t',(line.match(/\t/g)||[]).length] ];counts.sort((a,b)=>b[1]-a[1]);return counts[0][1]?counts[0][0]:',';}
function parseCSV(text){const first=text.split(/\r?\n/).find(x=>x.trim())||'';const delimiter=detectDelimiter(first);const rows=[];let row=[],cell='',quoted=false;for(let i=0;i<text.length;i++){const ch=text[i];if(ch==='"'){if(quoted&&text[i+1]==='"'){cell+='"';i++;}else quoted=!quoted;}else if(ch===delimiter&&!quoted){row.push(cell);cell='';}else if((ch==='\n'||ch==='\r')&&!quoted){if(ch==='\r'&&text[i+1]==='\n')i++;row.push(cell);if(row.some(v=>v.trim()!==''))rows.push(row);row=[];cell='';}else cell+=ch;}row.push(cell);if(row.some(v=>v.trim()!==''))rows.push(row);return rows;}
function num(v){let s=String(v??'').trim().replace(/[^\d,.\-]/g,'');if(!s)return 0;if(s.includes(',')&&s.includes('.')){if(s.lastIndexOf(',')>s.lastIndexOf('.'))s=s.replace(/\./g,'').replace(',','.');else s=s.replace(/,/g,'');}else if(s.includes(',')){const parts=s.split(',');s=parts.length===2&&parts[1].length<=2?s.replace(',','.'):s.replace(/,/g,'');}else if((s.match(/\./g)||[]).length>1)s=s.replace(/\./g,'');else if(s.includes('.')&&s.split('.')[1].length===3)s=s.replace('.','');const n=Number(s);return Number.isFinite(n)?n:0;}
function buildMapping(){mapping={};fieldDefs.forEach(([key,label,aliases])=>{const found=headers.findIndex(h=>aliases.some(a=>norm(h)===norm(a))||aliases.some(a=>norm(h).includes(norm(a))&&norm(a).length>5));mapping[key]=found>=0?String(found):'';});const box=$('csvMapping');box.innerHTML=fieldDefs.map(([key,label])=>`<label>${label}<select data-map="${key}"><option value="">No importar</option>${headers.map((h,i)=>`<option value="${i}" ${mapping[key]===String(i)?'selected':''}>${h||`Columna ${i+1}`}</option>`).join('')}</select></label>`).join('');box.hidden=false;box.querySelectorAll('select').forEach(s=>s.addEventListener('change',()=>{mapping[s.dataset.map]=s.value;}));}
function showPreview(){const sample=parsedRows.slice(0,5);$('csvPreview').innerHTML=`<table><thead><tr>${headers.map(h=>`<th>${escapeHtml(h)}</th>`).join('')}</tr></thead><tbody>${sample.map(r=>`<tr>${headers.map((_,i)=>`<td>${escapeHtml(r[i]??'')}</td>`).join('')}</tr>`).join('')}</tbody></table>`;$('csvPreviewWrap').hidden=false;}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
$('csvFile').addEventListener('change',async e=>{const file=e.target.files[0];resetCsv(false);if(!file)return;$('fileName').textContent=file.name;try{const text=await file.text();const rows=parseCSV(text);if(rows.length<2)throw new Error('El archivo no contiene encabezados y filas de datos suficientes.');headers=rows[0].map(x=>x.trim());parsedRows=rows.slice(1).filter(r=>r.some(x=>String(x).trim()!==''));buildMapping();showPreview();renderReport();$('csvStatus').className='csv-status success';$('csvStatus').textContent=`Archivo leído: ${parsedRows.length} filas y ${headers.length} columnas. Revisa las correspondencias detectadas antes de importar.`;$('importCsv').disabled=false;$('clearCsv').disabled=false;}catch(err){$('csvStatus').className='csv-status error';$('csvStatus').textContent=err.message;$('importCsv').disabled=true;}});
function resetCsv(clearFile=true){parsedRows=[];headers=[];mapping={};$('csvMapping').hidden=true;$('csvPreviewWrap').hidden=true;$('csvMapping').innerHTML='';$('csvPreview').innerHTML='';$('reportSummary').innerHTML='';$('reportGroups').innerHTML='';$('fullReportTable').innerHTML='<p class="tiny-note">Importa un CSV para consultar todas las métricas y registros.</p>';$('reportCount').textContent='Sin archivo importado';$('importCsv').disabled=true;$('clearCsv').disabled=true;$('csvStatus').className='csv-status';$('csvStatus').textContent='Admite separadores coma o punto y coma y encabezados comunes en español e inglés.';if(clearFile){$('csvFile').value='';$('fileName').textContent='Ningún archivo seleccionado';}}
$('clearCsv').addEventListener('click',()=>resetCsv(true));
$('importCsv').addEventListener('click',()=>{if(!parsedRows.length)return;const totals={};fieldDefs.forEach(([key])=>{const col=mapping[key];if(col!==undefined&&col!==''){totals[key]=parsedRows.reduce((sum,row)=>sum+num(row[Number(col)]),0);}});const imported=Object.keys(totals).filter(k=>k in demoFields);if(!imported.length){$('csvStatus').className='csv-status error';$('csvStatus').textContent='No hay columnas asignadas. Selecciona al menos una correspondencia válida.';return;}imported.forEach(k=>$(k).value=Math.round(totals[k]*100)/100);if('metaPurchases'in totals)$('purchases').value=Math.round(totals.metaPurchases);$('dataStatus').textContent='MÉTRICAS IMPORTADAS DESDE CSV';render();$('csvStatus').className='csv-status success';$('csvStatus').textContent=`Importación completada: ${imported.length} métricas actualizadas a partir de ${parsedRows.length} filas. Revisa los valores y la moneda antes de usarlos.`;});
const demoFields={spend:1,impressions:1,reach:1,linkClicks:1,lpv:1,metaPurchases:1,metaRevenue:1,addToCart:1,checkouts:1};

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
 const spendIdx=headers.indexOf('Amount spent (COP)'), valueIdx=headers.indexOf('Purchases conversion value'), nameIdx=headers.indexOf('Campaign name');
 const getNum=(row,idx)=>idx<0?0:num(row[idx]);
 const spendTotal=parsedRows.reduce((s,r)=>s+getNum(r,spendIdx),0);
 const valueTotal=parsedRows.reduce((s,r)=>s+getNum(r,valueIdx),0);
 const withSpend=parsedRows.filter(r=>getNum(r,spendIdx)>0).length;
 $('reportSummary').innerHTML=[['Registros CSV',parsedRows.length],['Registros con gasto',withSpend],['Inversión total',currency(spendTotal)],['Valor de compras',currency(valueTotal)]].map(x=>`<div class="report-stat"><span>${x[0]}</span><b>${x[1]}</b></div>`).join('');
 $('reportGroups').innerHTML=reportGroups.map(g=>`<div class="metric-group"><h4>${g.title}</h4><p>${g.fields.filter(f=>headers.includes(f)).map(f=>`<b>${escapeHtml(f)}</b>`).join(' · ')||'Sin columnas en este archivo'}</p></div>`).join('');
 const query=norm($('reportSearch').value), status=$('reportStatus').value;
 const visible=parsedRows.map((r,i)=>({r,i})).filter(({r})=>{
  const spend=getNum(r,spendIdx),name=nameIdx>=0?String(r[nameIdx]||''):'';
  return (!query||norm(name).includes(query))&&(status==='all'||(status==='spend'&&spend>0)||(status==='zero'&&spend===0)||(status==='inactive'&&/inactive|not_delivering/i.test(String(r[headers.indexOf('Campaign delivery')]||''))));
 });
 $('reportCount').textContent=`Mostrando ${visible.length} de ${parsedRows.length} registros · ${headers.length} columnas`;
 $('fullReportTable').innerHTML=`<table><thead><tr>${headers.map(h=>`<th title="${escapeHtml(h)}">${escapeHtml(h)}</th>`).join('')}</tr></thead><tbody>${visible.map(({r})=>`<tr>${headers.map((h,i)=>`<td title="${escapeHtml(r[i]??'')}">${escapeHtml(r[i]??'—')}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
}
$('reportSearch').addEventListener('input',renderReport);
$('reportStatus').addEventListener('change',renderReport);

render();renderCampaigns();
