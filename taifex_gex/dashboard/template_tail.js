
'use strict';
const $=id=>document.getElementById(id), all=s=>Array.from(document.querySelectorAll(s)),D=DATA,N=D.d.length,L=N-1,S=SNAPSHOT?.date===D.d[L]?SNAPSHOT:null;
const ok=Number.isFinite, f=(v,n=0)=>ok(v)?v.toLocaleString('en-US',{minimumFractionDigits:n,maximumFractionDigits:n}):'—', signed=(v,n=2)=>(v>0?'+':'')+f(v,n);
const green='var(--green)',red='var(--red)',gold='var(--gold)',ink='var(--ink)',rule='var(--rule)',clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const icon=d=>`<svg class="icon" viewBox="0 0 20 20" aria-hidden="true"><path d="${d}"/></svg>`;
const expand='M3 8V3h5m4 0h5v5M3 12v5h5m4 0h5v-5',close='M4 4l12 12M4 16 16 4';
let pinned=null,mode='curve',sign=1,zoom=false,period='3m',page=0,view='home',zoomed=null;
const val=k=>D[k][L],reg=val('gex'),spot=val('spot'),flip=val('flip'),pain=val('max_pain'),date=val('d'),delta=val('flip_dist');
const ranks=S?S.strike.map((k,i)=>[k,S.strike_gex[i]]).filter(([k,v])=>ok(k)&&ok(v)):[];
const svg=(w,h,body,title)=>`<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${title}">${body}</svg>`;
const line=(x,y,X,Y,c=rule,dash='',width=1)=>`<line x1="${x}" y1="${y}" x2="${X}" y2="${Y}" stroke="${c}" stroke-dasharray="${dash||'none'}" stroke-width="${width}"/>`;
const txt=(x,y,t,a='middle',attr='')=>`<text x="${x}" y="${y}" text-anchor="${a}" ${attr}>${t}</text>`;
const circle=(x,y,c,r=4)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="var(--card)" stroke-width="1.6"/>`;
const path=(d,c,w=2,extra='')=>`<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linejoin="round" stroke-linecap="round" ${extra}/>`;
function drawLine(vals,x,y,c,w=2,bridge=true){
 let d='',gap='',last=-1;
 vals.forEach((v,i)=>{if(!ok(v))return;
 const p=x(i).toFixed(2)+' '+y(v).toFixed(2);
 d+=(last>=0&&last+1===i?'L':'M')+p;
 if(bridge&&last>=0&&i-last>1&&i-last<=3)gap+=`M${x(last)} ${y(vals[last])}L${p}`;
 last=i});
 return path(d,c,w)+(gap?path(gap,c,w,'stroke-dasharray="4 4" opacity=".8" class="gap"'):'')
}
function spark(k,c){
 let v=D[k].slice(-21),a=v.filter(ok),lo=Math.min(...a),hi=Math.max(...a),x=i=>i*183/Math.max(v.length-1,1)+3,y=n=>31-(n-lo)/(hi-lo||1)*26;
 if(!a.length)return '';
 let trace=drawLine(v,x,y,c,1.7),area=v.every(ok)?`<path fill="url(#${k}Fill)" d="M3 36${v.map((n,i)=>'L'+x(i)+' '+y(n)).join('')}V36Z"/>`:'';
 return `<svg class="spark" viewBox="0 0 190 36" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="${k}Fill" x2="0" y2="1"><stop stop-color="${c}" stop-opacity=".26"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></linearGradient></defs>${area}${trace}${ok(v.at(-1))?`<circle cx="${x(v.length-1)}" cy="${y(v.at(-1))}" r="2.7" fill="${c}"/>`:''}</svg>`
}
function header(){
 $('stamp').textContent=date.replaceAll('-','.');
 $('footerRange').textContent=`${D.d[0]} — ${date}　·　${f(N)} 個交易日`;
 let etch='';
 for(let j=0;j<58;j++){
 const a=j/57;
 etch+=path(`M-60 ${95+110*a} C160 ${374-155*a} ${184+a*130} ${-195+310*a} 386 ${89+a*143} S552 ${246-a*365} 710 ${-5+a*159}`,'#d6bc75',.76,'opacity=".63"')
 }
 $('orn').innerHTML=etch;
 let detail=ok(delta)?`現貨${delta>0?'高於':delta<0?'低於':'等於'}翻轉點　<b>${f(Math.abs(delta),1)}</b> 點`:'本日無有效翻轉點';
 let summary=`<div class="prime"><div class="row"><h1>Gamma Flip</h1><span class="smallonly phoneDate">${date}</span></div><div class="big">${f(flip,1)}</div><div class="substrong">${detail}</div></div>`;
 for(const [k,name,n,c] of [['spot','加權指數',2,'#a1dcca'],['gex','淨 GEX',2,'#f3cb82'],['max_pain','Max Pain',0,'#f5ab8b']]){
  const v=val(k),prev=D[k][L-1],change=ok(v)&&ok(prev)?v-prev:null;
  const daily=ok(change)?(change===0?'持平':(change>0?'▲ ':'▼ ')+f(Math.abs(change),n)):'—';
  summary+=`<div class="stat" style="--tone:${c}"><label>${name}${k==='gex'?'<span class="smallonly">億</span>':''}</label><div class="figure">${k==='gex'?signed(v,n):f(v,n)}<small>${k==='gex'?'億元':'點'}</small></div><div class="change">${daily} <span class="wide">${k==='spot'&&prev&&ok(change)?'('+signed(change/prev*100)+'%)':'較前日'}</span></div>${spark(k,c)}</div>`
 }
 $('summary').innerHTML=summary;
 $('strip').innerHTML=`<div class="key"><span class="cap wide">TXO</span><span class="wide">台指選擇權</span><span class="divider wide"></span>最近到期 <b>${val('expiry')||'—'}</b><span class="divider"></span>剩餘 ${val('dte')??'—'} 天</div><div class="key"><span class="wide">${val('expiry')!==D.expiry[L-1]?'今日換約　·　':''}日盤收盤</span><span class="divider wide"></span><span class="state" style="color:${reg<0?'#ffaf93':'#a6e4c3'}">◆　${ok(reg)?(reg>0?'正':reg<0?'負':'零')+' Gamma':'—'}</span></div>`;
}
function leaders(){
 let rows=ranks.filter(r=>sign*r[1]>0).sort((a,b)=>sign*(b[1]-a[1])).slice(0,5);
 $('leaders').innerHTML=rows.map(([k,v],i)=>`<tr data-k="${k}"><td>${i+1}</td><td><button aria-label="標記履約價 ${k}" aria-pressed="false">${f(k)}</button></td><td><div class="bar" style="--w:${v/rows[0][1]*100}%;--c:${sign>0?green:red}">${signed(v,3)}</div></td><td>${ok(spot)?signed(k-spot,0):'—'}<span>${spot?signed(100*(k/spot-1))+'%':''}</span></td></tr>`).join('')||'<tr><td class="empty" colspan="4">本日無可列示的履約價</td></tr>';
 $('wallHint').innerHTML=`<span>點選履約價，標記圖表</span><span>${rows.length} / ${ranks.filter(r=>r[1]*sign>0).length} 檔</span>`
}
function axis(lo,hi,steps=5,pad=0){
 if(!ok(lo)||!ok(hi)){lo=0;hi=1}
 if(lo===hi){lo-=1;hi+=1}
 let diff=(hi-lo)*pad;lo-=diff;hi+=diff;
 const raw=(hi-lo)/steps,mag=10**Math.floor(Math.log10(raw)),step=mag*([1,1.5,2,2.5,3,4,5,6,8,10].find(v=>v>=raw/mag)||10);
 let a=Math.floor(lo/step)*step,b=Math.ceil(hi/step)*step;
 return {a,b,ticks:Array.from({length:Math.round((b-a)/step)+1},(_,i)=>a+i*step),dec:Math.max(0,Math.ceil(-Math.log10(step))+(step/mag%1!==0?1:0))};
}
function grid(ax,y,l,r,zero=false){
 return ax.ticks.map(t=>line(l,y(t),r,y(t),zero&&Math.abs(t)<1e-8?'var(--mut)':rule,Math.abs(t)<1e-8?'':'2 4')+txt(l-9,y(t)+4,f(t,ax.dec),'end')).join('')
}
function Xgrid(x,min,max,b,n){
 const ax=axis(min,max,n);
 return ax.ticks.filter(t=>t>=min&&t<=max).map(t=>txt(x(t),b+20,f(t))).join('')
}
const tiprow=(a,b)=>`<div><span>${a}</span><b>${b}</b></div>`;
function interact(id,w,h,body,title,points,detail,low,high){
 let box=$(id);
 box.innerHTML=svg(w,h,body+'<g class="focus"></g>',title)+'<div class="tip" hidden></div>';
 const focus=box.querySelector('.focus'),tip=box.querySelector('.tip');
 let i=points.length-1;
 box.probe=(k,x,y)=>{
 let g=box.querySelector('.probe');
 if(g)g.remove();
 if(!ok(k)||!ok(x)||!ok(y)||x<0||x>w)return;
 const px=clamp(x,34,w-34),ty=y>low+46?y-34:y+12;
 box.querySelector('svg').insertAdjacentHTML('beforeend',`<g class="probe">${line(x,low,x,high,red,'2 3',1.6)}${circle(x,y,red,4)}<rect x="${px-29}" y="${ty}" width="58" height="21" rx="3" fill="var(--red)"/>${txt(px,ty+15,f(k),'middle','class="label" style="fill:var(--card)"')}</g>`)
 };
 function show(j){
 i=clamp(j,0,points.length-1);
 let px=points[i],data=detail(i);
 focus.innerHTML=line(px,low,px,high,'var(--mut)','3 3')+(data[1]||'');
 tip.innerHTML=data[0];tip.hidden=false;
 tip.style.left=clamp(px+tip.offsetWidth+20>w?px-12-tip.offsetWidth:px+12,0,w-tip.offsetWidth)+'px';
 tip.style.top=low+'px';
 }
 const hide=()=>{tip.hidden=true;focus.innerHTML=''};
 box.onpointermove=box.onpointerdown=e=>{
 let a=e.clientX-box.getBoundingClientRect().left;
 let lo=0,hi=points.length-1;while(lo<hi){let m=(lo+hi)>>1;if(a>(points[m]+points[m+1])/2)lo=m+1;else hi=m}show(lo)
 };
 box.onpointerleave=e=>{if(e.pointerType!=='touch')hide()};box.onblur=hide;
 box.onkeydown=e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();show(i+(e.key==='ArrowLeft'?-1:1))}if(e.key==='Escape')hide()}
}
function size(id,defaultH){
 let node=$(id),w=node.clientWidth,large=node.closest('article').classList.contains('zoom');
 return [w,large?Math.max(295,Math.floor(innerHeight*.88)-168):defaultH,w<510]
}
function noPlot(id,desc='當日沒有可用的快照'){
 $(id).mark=null;$(id).innerHTML='<div class="empty">'+desc+'</div>';for(let key of ['onpointermove','onpointerdown','onpointerleave','onblur','onkeydown'])$(id)[key]=null
}


const leg=(name,v,c,d=false)=>`<span><i style="--c:${c}" class="${d?'diamond':''}"></i>${name}<b>${v}</b></span>`;
function mark(k){
 for(let row of all('#leaders [data-k]')){
 row.classList.toggle('current',Number(row.dataset.k)===k);
 row.querySelector('button').setAttribute('aria-pressed',Number(row.dataset.k)===pinned)
 }
 for(const id of ['curve','strikes'])$(id).mark?.(k)
}
$('leaders').onclick=e=>{
 let row=e.target.closest('tr[data-k]');if(!row)return;
 const k=Number(row.dataset.k);
 pinned=pinned===k?null:k;
 if(pinned&&zoom&&spot&&Math.abs(pinned/spot-1)>.03){zoom=false;press('window','all');strikes()}
 mark(pinned)
};
$('leaders').onpointerover=e=>{let r=e.target.closest('tr[data-k]');if(r&&e.pointerType==='mouse')mark(Number(r.dataset.k))};
$('leaders').onpointerleave=()=>mark(pinned);
function profile(){
 const isG=mode==='curve',xv=(isG?S?.curve_x:S?.pain_strike)||[],yv=(isG?S?.curve_gex:S?.pain_payout)||[];
 $('ptitle').innerHTML='<em>01</em>'+(isG?'Gamma 曲線':'到期給付曲線');
 $('curveLegend').innerHTML=leg('現貨',f(spot,2),ink)+leg(isG?'Flip':'Max Pain',f(isG?flip:pain,isG?1:0),gold,true)+(isG?leg('正 GEX','',green)+leg('負 GEX','',red):'');
 $('curveHint').innerHTML=`<span>${isG?'固定各履約價 IV，模擬現貨變動':'買賣權到期內含價值合計'}</span><b>${isG?'假設現貨':'假設結算價'}（點）</b>`;
 if(xv.length<2||!yv.every(ok))return noPlot('curve');
 const [w,h,small]=size('curve',innerWidth<740?228:263),l=small?36:48,r=w-(small?17:24),t=34,b=h-28;
 const ax=axis(Math.min(0,...yv),Math.max(0,...yv),5),x=k=>l+(r-l)*(k-xv[0])/(xv.at(-1)-xv[0]),y=n=>t+(b-t)*(ax.b-n)/(ax.b-ax.a);
 let body=grid(ax,y,l,r,true)+Xgrid(x,xv[0],xv.at(-1),b,small?4:7)+txt(l-7,14,'億元','end');
 const points=xv.map(x),d=yv.map((v,i)=>(i?'L':'M')+points[i].toFixed(2)+' '+y(v).toFixed(2)).join(''),z=y(0);
 for(const [id,c,start,end,from,to] of [['up',isG?green:gold,t,z,0,1],['dn',red,z,b,1,0]]){
  if(end<=start)continue;
  body+=`<defs><linearGradient id="fill${id}" x1="0" x2="0" y1="${from}" y2="${to}"><stop stop-color="${c}" stop-opacity=".29"/><stop offset="1" stop-color="${c}" stop-opacity=".025"/></linearGradient><clipPath id="mask${id}"><rect x="${l-2}" y="${start-1}" width="${r-l+4}" height="${end-start+2}"/></clipPath></defs><g clip-path="url(#mask${id})"><path d="${d}L${r} ${z}H${l}Z" fill="url(#fill${id})"/>${path(d,c,2.7)}</g>`;
 }
 const labels=[];
 for(const [key,c,name] of [[isG?flip:pain,gold,isG?'Flip':'Pain'],[spot,ink,'現貨']]){
  if(!ok(key)||key<xv[0]||key>xv.at(-1))continue;
  let a=x(key),i=clamp(xv.findIndex(v=>v>=key),1,xv.length-1),v=yv[i-1]+(yv[i]-yv[i-1])*(key-xv[i-1])/(xv[i]-xv[i-1]);
  body+=line(a,t,a,b,c,'4 4',1.25)+circle(a,y(v),c,5);
  labels.push({a,c,name,center:clamp(a,l+24,r-23)})
 }
 labels.sort((a,b)=>a.a-b.a);
 if(labels.length===2&&labels[1].center-labels[0].center<53){
 let mid=clamp((labels[0].a+labels[1].a)/2,l+51,r-51);labels[0].center=mid-27;labels[1].center=mid+27
 }
 for(const {a,c,name,center} of labels)body+=line(a,t,center,24,c)+`<rect x="${center-22}" y="3" width="44" height="21" fill="${c}" rx="3"/>`+txt(center,18,name,'middle','class="label" style="fill:var(--card)"');
 interact('curve',w,h,body,isG?'淨 GEX 對假設現貨曲線':'Max Pain 到期給付',points,i=>[`<strong>${f(xv[i],isG?1:0)} 點</strong>`+tiprow(isG?'淨 GEX':'給付',f(yv[i],3)+' 億'),circle(points[i],y(yv[i]),ink)],t,b)
 $('curve').mark=k=>{
 let j=xv.findIndex(n=>n>=k);
 if(!ok(k)||j<0||k<xv[0])return $('curve').probe(null);
 let v=j?yv[j-1]+(yv[j]-yv[j-1])*(k-xv[j-1])/(xv[j]-xv[j-1]):yv[0];
 $('curve').probe(k,x(k),y(v))
 };$('curve').mark(pinned)
}
function strikes(){
 const data=ranks.filter(([k])=>!zoom||!spot||Math.abs(k/spot-1)<=.03);
 $('strikeHint').innerHTML=`<span>${data.length} 個履約價</span><b>${data.length?f(data[0][0])+' – '+f(data.at(-1)[0]):'—'}</b>`;
 if(!data.length)return noPlot('strikes','此範圍無可用快照');
 const [w,h,small]=size('strikes',innerWidth<740?245:300),l=small?38:47,r=w-20,t=29,b=h-28,values=data.map(a=>a[1]);
 let ax=axis(Math.min(...values,0),Math.max(...values,0),5);
 const min=data[0][0]-45,max=data.at(-1)[0]+45,x=k=>l+(k-min)/(max-min)*(r-l),y=v=>t+(ax.b-v)/(ax.b-ax.a)*(b-t),bw=clamp((r-l)*42/(max-min),1,14),z=y(0);
 let body=grid(ax,y,l,r,true)+Xgrid(x,min,max,b,small?4:6);
 for(const [k,v] of data)if(v!==0)body+=`<rect x="${x(k)-bw/2}" y="${v>0?Math.min(z-.7,y(v)):z}" width="${bw}" height="${Math.max(.7,Math.abs(z-y(v)))}" fill="${v>0?green:red}" rx=".5"/>`;
 if(ok(spot)&&spot>min&&spot<max)body+=line(x(spot),t-7,x(spot),b,gold,'4 3')+txt(clamp(x(spot),l+32,r-32),14,'現貨 '+f(spot),'middle','class="label" style="fill:var(--gold)"');
 interact('strikes',w,h,body,'各履約價淨 GEX',data.map(a=>x(a[0])),i=>[`<strong>履約價 ${f(data[i][0])}</strong>`+tiprow('淨 GEX',signed(data[i][1],3)+' 億')+tiprow('距現貨',ok(spot)?signed(data[i][0]-spot,1):'—'),circle(x(data[i][0]),y(data[i][1]),ink)],t,b)
 $('strikes').mark=k=>{
 const row=data.find(a=>a[0]===k);
 if(!row)return $('strikes').probe(null);
 $('strikes').probe(k,x(k),y(row[1]))
 };$('strikes').mark(pinned)
}
const periods={'1m':'1 月','3m':'3 月','6m':'半年','1y':'1 年','all':'全部'},years=Array.from(new Set(D.d.map(d=>d.slice(0,4)))).reverse();
function bounds(){
 if(years.includes(period))return [D.d.findIndex(d=>d.startsWith(period)),D.d.findLastIndex(d=>d.startsWith(period))+1];
 const start=new Date(date+'T00:00:00Z'),day=start.getUTCDate();
 if(period==='all')return [0,N];
 start.setUTCDate(1);start.setUTCMonth(start.getUTCMonth()-({'1m':1,'3m':3,'6m':6,'1y':12}[period]));
 const end=new Date(start);end.setUTCMonth(end.getUTCMonth()+1,0);start.setUTCDate(Math.min(day,end.getUTCDate()));
 return [Math.max(0,D.d.findIndex(d=>d>=start.toISOString().slice(0,10))),N]
}
const series=[['spot','現貨',green],['flip','Gamma Flip',red],['max_pain','Max Pain',gold],['gex','淨 GEX',ink]],sel=new Set(series.map(s=>s[0]));
function trend(){
 let [a,end]=bounds(),n=end-a;
 $('lines').innerHTML=series.map(([k,name,c])=>`<button data-k="${k}" aria-pressed="${sel.has(k)}"><i style="--c:${c}"></i>${name}</button>`).join('');
 let missing=D.flip.slice(a,end).some(v=>!ok(v));
 $('period').textContent=`${D.d[a]} — ${D.d[end-1]} · ${f(n)} 日`+(missing&&sel.has('flip')?'　虛線跨越無值日':'');
 const [w,h,small]=size('trend',innerWidth<740?272:300),l=small?44:57,r=w-(small?15:20),t=12,b=h-27,bar=sel.has('gex'),curves=series.slice(0,3).filter(([k])=>sel.has(k));
 const yb=bar?b-(b-t)*.32:b,gt=curves.length?yb+33:t+5;
 const x=i=>n===1?(l+r)/2:l+i/(n-1)*(r-l),points=Array.from({length:n},(_,i)=>x(i));
 let body='',scale={};
 if(curves.length){
 let vals=curves.flatMap(([k])=>D[k].slice(a,end)).filter(ok),ax=axis(Math.min(...vals),Math.max(...vals),4,.02),y=v=>t+(ax.b-v)/(ax.b-ax.a)*(yb-t);
 body+=grid(ax,y,l,r);
 for(let [k,name,c] of [...curves].reverse()){
 let vals=D[k].slice(a,end);scale[k]=y;
 body+=drawLine(vals,x,y,c,k==='spot'?2.3:1.65);
 if(ok(vals.at(-1)))body+=circle(x(n-1),y(vals.at(-1)),c,3.7)
 }
 }
 if(bar){
 let vals=D.gex.slice(a,end),ax=axis(Math.min(0,...vals.filter(ok)),Math.max(0,...vals.filter(ok)),curves.length?2:5),y=v=>gt+(ax.b-v)/(ax.b-ax.a)*(b-gt);
 let bw=clamp((r-l)/n*.74,.5,15);scale.gex=y;
 body+=line(l,y(0),r,y(0),'var(--mut)')+txt(l-8,y(0)+4,'0','end');
 for(const v of ax.ticks)if(Math.abs(y(v)-y(0))>14)body+=line(l,y(v),r,y(v),rule,'2 4')+txt(l-8,y(v)+4,f(v,ax.dec),'end');
 body+=txt(l-7,gt-11,'億元','end');
 vals.forEach((v,i)=>{if(ok(v)&&v!==0)body+=line(x(i),y(0),x(i),y(v),v>0?green:red,'',bw)});
 }
 const ticks=Math.min(n,small?4:7);
 for(let i=0;i<ticks;i++){let j=Math.round(i*(n-1)/Math.max(1,ticks-1)),dt=D.d[a+j];body+=txt(x(j),b+19,n>250?dt.slice(0,7):dt.slice(5),i===0?'start':i===ticks-1?'end':'middle')}
 interact('trend',w,h,body,'現貨、Gamma Flip、Max Pain 與每日淨 GEX',points,i=>[`<strong>${D.d[a+i]}</strong>`+series.filter(([k])=>sel.has(k)).map(([k,name])=>tiprow(name,k==='gex'?signed(D[k][a+i])+' 億':f(D[k][a+i],k==='spot'?2:k==='flip'?1:0))).join('')+tiprow('合約',D.expiry[a+i]||'—'),series.map(([k,_,c])=>scale[k]&&ok(D[k][a+i])?circle(x(i),scale[k](D[k][a+i]),c):'').join('')],t,b)
}


function records(){
 const [a,b]=bounds(),n=b-a,pages=Math.ceil(n/20);
 page=clamp(page,0,pages-1);
 $('sumRange').textContent=`${D.d[a]} — ${D.d[b-1]}　·　${f(n)} 個交易日`;
 let html='';
 for(let i=b-page*20-1;i>=Math.max(a,b-(page+1)*20);i--){
 html+=`<tr><td>${D.d[i]}</td><td>${f(D.spot[i],2)}</td><td>${f(D.flip[i],1)}</td><td>${signed(D.flip_dist[i],1)}</td><td>${f(D.max_pain[i])}</td><td>${signed(D.max_pain_dist[i],1)}</td><td class="${D.gex[i]<0?'neg':'pos'}">${signed(D.gex[i])}</td><td>${D.expiry[i]??'—'}</td><td>${D.dte[i]??'—'}</td></tr>`
 }
 $('ledger').innerHTML=html;$('position').textContent=`第 ${page+1} / ${pages} 頁`;
 $('prev').disabled=page===0;$('next').disabled=page>=pages-1
}
function exportCSV(){
 let [a,b]=bounds(),keys=['d','spot','flip','flip_dist','max_pain','max_pain_dist','gex','regime','expiry','dte'],rows=['trade_date,spot,gamma_flip,flip_dist,max_pain,max_pain_dist,gex_total_e8,gex_regime,expiry_used,dte'];
 for(let i=a;i<b;i++)rows.push(keys.map(k=>D[k][i]??'').join(','));
 const link=document.createElement('a');link.href=URL.createObjectURL(new Blob(['\uFEFF',rows.join('\r\n')],{type:'text/csv;charset=utf-8'}));link.download=`TXO_GEX_${D.d[a]}_${D.d[b-1]}.csv`;link.click();setTimeout(()=>URL.revokeObjectURL(link.href),1000)
}
function press(id,v){all('#'+id+' button').forEach(el=>el.setAttribute('aria-pressed',Object.values(el.dataset)[0]===v))}
function range(v){
 period=v||'3m';page=0;
 for(let suffix of ['','2']){press('range'+suffix,period);$('year'+suffix).value=years.includes(period)?period:''}
 if(view==='home')trend();else records()
}
function charts(){if(view==='home'){profile();strikes();trend()}}
function toggleZoom(article){
 if(zoomed){zoomed.classList.remove('zoom');zoomed.querySelector('.expand').innerHTML=icon(expand);zoomed.querySelector('.expand').setAttribute('aria-label',zoomed.dataset.label);zoomed=null}
 else if(article){zoomed=article;let btn=article.querySelector('.expand');article.dataset.label=btn.getAttribute('aria-label');btn.setAttribute('aria-label','還原圖表');btn.innerHTML=icon(close);article.classList.add('zoom')}
 document.body.classList.toggle('large',!!zoomed);charts()
}
function switchPage(next){
 if(zoomed)toggleZoom();
 view=next;for(let id of ['home','records','guide'])$(id).hidden=id!==view;
 all('.tabs button').forEach(el=>el.setAttribute('aria-current',el.dataset.page===view));
 if(view==='home')charts();if(view==='records')records();window.scrollTo(0,0)
}
for(let s of ['','2']){
 $('range'+s).innerHTML=Object.entries(periods).map(([v,n])=>`<button data-period="${v}">${n}</button>`).join('');
 $('year'+s).innerHTML='<option value="">年度</option>'+years.map(y=>`<option>${y}</option>`).join('');
 $('year'+s).onchange=e=>range(e.target.value)
}
document.addEventListener('pointerdown',e=>{for(let plot of all('.graph'))if(!plot.contains(e.target))plot.onblur?.()});
document.addEventListener('click',e=>{
 let btn=e.target.closest('button');
 if(zoomed&&!e.target.closest('.zoom')){toggleZoom();return}
 if(!btn)return;
 let d=btn.dataset;
 if(d.page)switchPage(d.page);
 if(d.mode){mode=d.mode;press('modes',mode);profile()}
 if(d.sign){sign=Number(d.sign);press('sign',d.sign);pinned=null;leaders();mark(null)}
 if(d.win){zoom=d.win==='zoom';press('window',d.win);strikes()}
 if(d.period)range(d.period);
 if(d.k&&btn.closest('#lines')){if(sel.has(d.k)){if(sel.size>1)sel.delete(d.k)}else sel.add(d.k);trend()}
 if(btn.classList.contains('expand'))toggleZoom(btn.closest('article'));
 if(btn.id==='prev'||btn.id==='next'){page+=btn.id==='next'?1:-1;records();$('records').scrollIntoView()}
 if(btn.id==='export')exportCSV()
});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&zoomed)toggleZoom()});
let resize;window.addEventListener('resize',()=>{clearTimeout(resize);resize=setTimeout(charts,90)});
all('.expand').forEach(b=>b.innerHTML=icon(expand));
header();leaders();range('3m');profile();strikes();

