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
const shared=el('shared')
shared.onchange=()=>run()
let id=0,timer,o,data={}
function run(){
  const v=Object.fromEntries(Object.entries(controls).map(([k,f])=>[k,f()]))
  if(el('drug').disabled)el('drug').previousElementSibling.value='Off'
  o={...v,wrong:v.wrong/100,shared:shared.checked,mean:[v.good,el('drug').disabled?0:v.drug],growth:[[v.g0,v.g1],[v.g2,v.g3]]}
  clearTimeout(timer)
  id++
  el('progress').textContent='Calculating…'
  timer=setTimeout(()=>worker.postMessage({id,o}),140)
}
function preset(){
  for(const k in controls)el(k).value=el(k).defaultValue
  shared.checked=false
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
function endSearch(message){
  el('progress').textContent=message
}
worker.onerror=()=>endSearch('Simulation unavailable. Reload to retry.')
worker.onmessage=({data:d})=>{
  if(d.id!==id)return
  if(d.error)return endSearch(d.error)
  if(d.points){
    Object.assign(data,d)
    el('score').textContent=d.score.toFixed(2)
    const n=d.points.at(-1)[2]*100
    el('mix').innerHTML='<div style="width:'+n+'%"></div>'
    el('normal').textContent=n.toFixed(1)+'%'
    el('persist').textContent=(100-n).toFixed(1)+'%'
    el('history').setAttribute('aria-label','After 400 hours, '+d.points.at(-1)[1].toFixed(1)+' net doublings, '+n.toFixed(1)+'% Normal.')
  }
  endSearch('')
  const peak=d.peak
  const env=o.mean[1]?1/o.good:0
  Object.assign(data,{curve:d.curve,peak,env})
  el('best').textContent='The best tested rate is '+peak[0].toPrecision(3)+'/h ('+peak[1].toFixed(2)+' doublings per day)'+(env&&peak[0]<.00101?'. That is the lowest rate on the chart, so switching hardly pays here.':env?', '+(peak[0]/env).toFixed(2)+' times the rate at which good times end ('+env.toPrecision(3)+'/h).':'. Without drug exposure the environment never changes.')
  const scores=[peak[1],...d.others],lo=Math.min(0,...scores),range=Math.max(0,...scores)-lo||1
  const ranking=['Gambling at the best rate','Sensor','Always Normal'].map((name,i)=>[name,scores[i]]).sort((a,b)=>b[1]-a[1])
  el('bars').innerHTML=ranking.map(([name,x])=>name+'<strong>'+x.toFixed(2)+'</strong><div><i style="left:'+100*(Math.min(0,x)-lo)/range+'%;width:'+100*Math.abs(x)/range+'%"></i></div>').join('')
  const margin=ranking[0][1]-ranking[1][1]
  el('winner').textContent=margin<.000001?'The leading strategies tie.':ranking[0][0]+' beats '+ranking[1][0]+' by '+(margin<.01?'less than 0.01':margin.toFixed(2))+' doublings per day.'
  redraw()
}
run()
const STRATEGY = {
  hedge: ['Gambling at the best rate', 'Cells switch at random, without reading the environment.'],
  good: ['A good sensor', 'Reacts in 0.5 h, misreads 5%, costs 0.02 /h.'],
  poor: ['A poor sensor', 'Reacts in 4 h, misreads 25%, costs 0.05 /h.'],
  commit: ['Always Normal', 'No persisters at all.']
}
const CLAIM = {
  A_hedgeBeatsCommit: 'Gambling beats never persisting.',
  B_goodSensorBeatsHedge: 'The good sensor beats gambling, when each cell makes its own mistakes.',
  B_shared: 'The good sensor beats gambling, when all cells make the same mistake together.',
  C_hedgeBeatsPoorSensor: 'Gambling beats the poor sensor, with separate mistakes.',
  C_shared: 'Gambling beats the poor sensor, with shared mistakes.',
  D_rateNearGoodTimesEnding: 'The best switching rate is within three times, either way, of how often good times end.'
}
const verdict = s => s >= 0.9 ? 'holds' : s <= 0.1 ? 'against' : 'uncertain'

async function study(){
  const box=el('study')
  const add=(parent,tag,text='',cls='')=>{const n=document.createElement(tag);n.textContent=text;if(cls)n.className=cls;parent.append(n);return n}
  try{
    const r=await fetch('./results/study.json')
    if(!r.ok)throw Error()
    const s=await r.json()
    const scores=s.scores, keys=Object.keys(STRATEGY).filter(k=>scores[k])
    add(box,'p','').innerHTML='<b>A good sensor is a safe bet only if cells make their mistakes separately.</b>'
    add(box,'p','The settings above are one guess. We drew '+s.draws+' different sets of growth rates and environment timings, scored every strategy in each, and counted how often each comparison held.')
    const lo=Math.min(...keys.map(k=>scores[k].p5)), hi=Math.max(...keys.map(k=>scores[k].p95))
    const pct=n=>100*(n-lo)/((hi-lo)||1)+'%'
    for(const k of keys){
      const v=scores[k], row=add(box,'div','','range')
      const label=add(row,'span')
      add(label,'strong',STRATEGY[k][0]).style.float='none'
      add(label,'small',' '+STRATEGY[k][1])
      const track=add(row,'span','','track'), bar=add(track,'b')
      bar.style.left=pct(v.p5); bar.style.width=(100*(v.p95-v.p5)/((hi-lo)||1))+'%'
      add(track,'em').style.left=pct(v.median)
      add(row,'span',v.median.toFixed(1)+' ('+v.p5.toFixed(1)+' to '+v.p95.toFixed(1)+')')
    }
    add(box,'p','Median doublings per day, with the middle 90% as a bar. Sensors here make separate mistakes.','note')
    add(box,'p','Share of parameter sets where each statement held')
    for(const [k,name] of Object.entries(CLAIM)){
      if(s.claims[k]==null)continue
      const row=add(box,'div','','claim')
      add(row,'span',name)
      add(row,'strong',(100*s.claims[k]).toFixed(1)+'% · '+verdict(s.claims[k])).style.float='none'
    }
  }catch(e){box.textContent='Study results are not available yet. You can still explore the simulation above.'}
}
study()
