import {art,plot} from './draw.js'
const el=id=>document.getElementById(id)
const worker=new Worker('./src/worker.js',{type:'module'})
const controls={}
function slider(group,key,title,min,max,step,value,unit=''){
  const label=document.createElement('label')
  label.htmlFor=key
  label.innerHTML=title+'<output></output><input type="range" id="'+key+'" min="'+min+'" max="'+max+'" step="'+step+'" value="'+value+'">'
  el(group).append(label)
  const input=el(key)
  controls[key]=()=>{
    const n=key==='rate'?+Math.exp(+input.value).toPrecision(3):+input.value
    input.previousElementSibling.value=input.ariaValueText=n+unit
    return n
  }
  input.oninput=()=>run()
}
slider('settings','rate','Switching rate',Math.log(.001),Math.log(3),'any',Math.log(.02),' /h')
slider('settings','good','Good times',1,100,1,20,' h')
slider('settings','drug','Drug duration',.5,50,.5,2,' h')
;['Normal in good times','Persister in good times','Normal under drug','Persister under drug'].forEach((name,i)=>slider('growth','g'+i,name,-3,2,.01,[.6,0,-2,-.02][i]))
slider('sensor','delay','Delay',0,12,.1,.5,' h')
slider('sensor','wrong','Wrong readings',0,100,1,5,'%')
slider('sensor','cost','Growth cost',0,.5,.005,.03,' /h')
let id=0,timer,o,data={}
function run(){
  const v=Object.fromEntries(Object.entries(controls).map(([k,f])=>[k,f()]))
  if(el('drug').disabled)el('drug').previousElementSibling.value='Off'
  o={...v,wrong:v.wrong/100,mean:[v.good,el('drug').disabled?0:v.drug],growth:[[v.g0,v.g1],[v.g2,v.g3]]}
  clearTimeout(timer)
  worker.postMessage({id:++id})
  el('progress').textContent='Calculating…'
  timer=setTimeout(()=>worker.postMessage({id,o}),140)
}
function preset(){
  for(const k in controls)el(k).value=el(k).defaultValue
  const i=el('preset').selectedIndex
  el('good').value=[20,4,100,20][i]
  el('drug').disabled=i===3
  run()
}
el('preset').onchange=preset
el('reset').onclick=()=>{el('preset').selectedIndex=0;preset()}
function redraw(){
  art(el('art'))
  if(data.points)plot(el('history'),data)
  if(data.curve)plot(el('curve'),data,true)
}
new ResizeObserver(redraw).observe(document.querySelector('main'))
worker.onerror=()=>el('progress').textContent='Simulation unavailable. Reload to retry.'
worker.onmessage=({data:d})=>{
  if(d.id!==id)return
  if(d.error)return el('progress').textContent=d.error
  if(d.progress)return el('progress').textContent='Searching… '+d.progress+'%'
  if(d.points){
    data=d
    el('score').textContent=d.score.toFixed(2)
    const n=d.points.at(-1)[2]*100
    el('mix').innerHTML='<div style="width:'+n+'%"></div>'
    el('normal').textContent=n.toFixed(1)+'%'
    el('persist').textContent=(100-n).toFixed(1)+'%'
    el('history').setAttribute('aria-label','After 400 hours, '+d.points.at(-1)[1].toFixed(1)+' net doublings, '+n.toFixed(1)+'% Normal.')
    redraw()
    return
  }
  el('progress').textContent=''
  const peak=d.curve.reduce((a,b)=>a[1]>=b[1]?a:b)
  const env=o.mean[1]?1/o.good:0
  Object.assign(data,{curve:d.curve,peak,env})
  el('best').textContent='The best tested rate is '+peak[0].toPrecision(3)+'/h ('+peak[1].toFixed(2)+' doublings per day)'+(env?', '+(peak[0]/env).toFixed(2)+' times the rate at which good times end ('+env.toPrecision(3)+'/h).':'. Without drug exposure the environment never changes.')
  const scores=[peak[1],...d.others],lo=Math.min(0,...scores),range=Math.max(0,...scores)-lo||1
  const ranking=['Random switching','Sensor','Always Normal'].map((name,i)=>[name,scores[i]]).sort((a,b)=>b[1]-a[1])
  el('bars').innerHTML=ranking.map(([name,x])=>name+'<strong>'+x.toFixed(2)+'</strong><div><i style="left:'+100*(Math.min(0,x)-lo)/range+'%;width:'+100*Math.abs(x)/range+'%"></i></div>').join('')
  const margin=ranking[0][1]-ranking[1][1]
  el('winner').textContent=margin<.000001?'The leading strategies tie.':ranking[0][0]+' beats '+ranking[1][0]+' by '+(margin<.01?'less than 0.01':margin.toFixed(2))+' doublings per day.'
  redraw()
}
run()
async function study(){
  const box=el('study')
  try{
    const r=await fetch('./results/study.json')
    if(!r.ok)throw Error()
    const s=await r.json()
    const line=t=>box.append(Object.assign(document.createElement('p'),{textContent:t}))
    line('Median and middle 90% in doublings per day')
    for(const [name,v] of Object.entries(s.strategies??s.scores)){
      const [low,high]=v.middle90??[v.p05??v.lo,v.p95??v.hi]
      line((v.name??name)+' — '+v.median.toFixed(2)+' ('+low.toFixed(2)+' to '+high.toFixed(2)+')')
    }
    for(const [name,v] of Object.entries(s.claims))line((v.label??name)+' held in '+((v.share??v)*100).toFixed(1)+'% of parameter sets.')
  }catch{box.textContent='Study results are not available yet. You can still explore the simulation above.'}
}
study()
