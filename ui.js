const C=BaziCore,stem='Jiǎ Yǐ Bǐng Dīng Wù Jǐ Gēng Xīn Rén Guǐ'.split(' '),branch='Zǐ Chǒu Yín Mǎo Chén Sì Wǔ Wèi Shēn Yǒu Xū Hài'.split(' ')
const pad=n=>String(n).padStart(2,'0')
function calendar(v){
 const [y,m,d]=v.date.split('-').map(Number),[h,mi]=v.time.split(':').map(Number)
 const input={y,m,d,h,mi,calendar:'solar',zi:v.zi,gender:+v.flow,place:{tz:'manual',utcOffset:+v.offset,lon:+v.lon},dst:'off',trueSolar:v.solar}
 const T=C.resolveTime(input),pl=C.computePillars(T,input)
 const P=[pl.year,pl.month,pl.day,pl.hour].map(gz=>({gz,gan:gz%10,zhi:gz%12}))
 const counts=[0,0,0,0,0]
 for(const p of P){counts[C.GAN_WX[p.gan]]++;counts[C.ZHI_WX[p.zhi]]++}
 const cycles=dayun({T,P,pl,input}).list.map(x=>({start:x.startYear+'-'+pad(x.startMonth),pair:C.gzStr(x.gz)}))
 return {P,counts,cycles,lunar:Astro.solarToLunar(y,m,d),clock:T.eff,delta:T.totalCorr}
}
const initial={date:'2000-01-01',time:'12:00',offset:'8',zi:'next',flow:'1',solar:false,lon:'120'}
let value={...initial},dirty=false
function render(){
 const field=(id,title,settings)=>`<label>${title}<input id="${id}" required ${settings} value="${E(value[id])}"></label>`
 const choice=(id,options)=>`<label>${L(id)}<select id="${id}">${options.map(([v,t])=>`<option value="${v}" ${value[id]===v?'selected':''}>${t}</option>`).join('')}</select></label>`
 $main.innerHTML=head()+`<div class="layout"><article id="results" aria-live="polite"></article><aside><form>
 <div class="row"><h2>1901 – 2099</h2><small>${L('demo')} · 2000-01-01</small></div>
 ${field('date',L('date'),'type=date min="1901-01-01" max="2099-12-31"')}
 <div class="fields">${field('time',L('time'),'type=time')}${field('offset','UTC ± h','type=number step=0.25 min=-12 max=14')}${choice('zi',[['next','23:00'],['split','00:00']])}${choice('flow',[['1',L('men')],['0',L('women')]])}</div>
 <label><input type="checkbox" id="solar" ${value.solar?'checked':''}> ${L('solar')}</label>
 ${field('lon','λ (°)','type=number min=-180 max=180 step=any')}
 <div class="actions">${btn('compute',L('calculate'),'primary')}<button type="button" id="reset">${L('reset')}</button></div></form></aside></div>`
 function sync(){$('#lon').disabled=!$('#solar').checked;$('#lon').parentElement.hidden=$('#lon').disabled}
 sync()
 $('form').oninput=()=>{sync();for(const k of Object.keys(value))value[k]=k==='solar'?$('#solar').checked:$('#'+k).value;dirty=true;$('#results').innerHTML='→ '+L('calculate')}
 $('form').onsubmit=e=>{e.preventDefault();show();dirty=false;count()}
 $('#reset').onclick=()=>{dirty=false;value={...initial};render()}
 if(!dirty)show();else $('#results').textContent='→ '+L('calculate')
}
function show(){
 const {P,counts,cycles,lunar:r,clock:t,delta}=calendar(value),units=L('units').split(' ')
 $('#results').innerHTML=`<div class="row"><h2>${L('lunar')}　${r.year} / ${r.leap?L('leap'):''}${r.month} / ${r.day}</h2>${btn('export',L('export')+' JSON')}</div>
 <p dir="ltr">${t.y}-${pad(t.m)}-${pad(t.d)}　${pad(t.h)}:${pad(t.mi)}　Δ ${delta} min</p>
 <div class="pillars" dir="ltr">${P.map((p,i)=>`<div class="metric"><small>${units[i]}</small><div class="big">${C.GAN[p.gan]}<br>${C.ZHI[p.zhi]}</div>${stem[p.gan]} ${branch[p.zhi]}</div>`).join('')}</div>
 <h3 class="meta">${L('sum')}</h3><div class="row">${L('elements').split(' ').map((s,i)=>`<span>${s}　<b>${counts[i]}</b></span>`).join('')}</div>
 <hr><h3>${L('decade')}</h3><div class="cycles" dir="ltr">${cycles.map(c=>`<div class="metric"><b>${c.pair}</b><small>${c.start}</small></div>`).join('')}</div>`
 $('#export').onclick=()=>download('pillars.json',JSON.stringify({pillars:P.map(p=>C.gzStr(p.gz)),elements:Object.fromEntries(C.WX.map((s,i)=>[s,counts[i]])),cycles},null,2),'application/json')
}
