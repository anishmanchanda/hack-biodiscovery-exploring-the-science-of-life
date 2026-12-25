import {art,plot,comparison} from './draw.js'
import {compareErrors} from './model.js'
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
    const n=(key==='rate'||key==='wake')?+Math.exp(+input.value).toPrecision(3):+input.value
    input.previousElementSibling.value=input.ariaValueText=n+unit
    return n
  }
  input.oninput=()=>run()
}
slider('settings','rate','Hide rate',Math.log(.00001),Math.log(3),'any',Math.log(.02),' /h')
slider('settings','wake','Wake rate',Math.log(.00001),Math.log(3),'any',Math.log(.1),' /h')
slider('settings','good','Good times',1,100,1,20,' h')
slider('settings','drug','Drug duration',.5,50,.5,2,' h')
;['Normal in good times','Persister in good times','Normal under drug','Persister under drug'].forEach((name,i)=>slider('growth','g'+i,name,-3,2,.01,[.6,0,-2,-.02][i]))
slider('sensor','delay','Delay',0,12,.1,.5,' h')
slider('sensor','wrong','Wrong readings',0,100,1,5,'%')
slider('sensor','cost','Growth cost',0,.5,.005,.02,' /h')
const shared=el('shared'), correlation=el('correlation'), zoom=el('zoom')
let id=0,timer,o,data
function run(){
  const v=Object.fromEntries(Object.entries(controls).map(([k,f])=>[k,f()]))
  if(el('drug').disabled)el('drug').previousElementSibling.value='Off'
  o={...v,wrong:v.wrong/100,mean:[v.good,el('drug').disabled?0:v.drug],growth:[[v.g0,v.g1],[v.g2,v.g3]]}
  clearTimeout(timer)
  id++
  el('progress').textContent='Calculating…'
  timer=setTimeout(()=>worker.postMessage({id,o}),90)
}
function preset(){
  for(const k in controls)el(k).value=el(k).defaultValue
  correlation.value=0
  zoom.checked=false
  const i=el('preset').selectedIndex
  el('good').value=[20,4,100,20][i]
  el('drug').disabled=i===3
  run()
}
el('preset').onchange=preset
el('reset').onclick=()=>{el('preset').selectedIndex=2;ask(0);preset()}
shared.onchange=()=>{correlation.value=shared.checked?100:0;updateScores()}
correlation.oninput=updateScores
zoom.onchange=population
el('flip').onclick=()=>{
  if(data?.crossing==null){el('preset').selectedIndex=2;preset();return}
  correlation.value=Number(correlation.value)>data.crossing*100?0:100
  updateScores()
}
function population(){
  if(!data)return
  const drug=data.bands.filter(b=>b[2]).sort((a,b)=>b[1]-b[0]-(a[1]-a[0]))[0]
  zoom.disabled=!drug
  if(!drug)zoom.checked=false
  const window=zoom.checked?drug.slice(0,2):[0,400]
  const points=data.points.filter(([t])=>t>=window[0]&&t<=window[1])
  plot(el('history'),{...data,points})
  const [t,total,f]=points.at(-1), n=f*100
  el('mix-time').textContent='Population at '+(+t.toFixed(2))+' h'
  el('mix').innerHTML='<div style="width:'+n+'%"></div>'
  el('normal').textContent=n.toFixed(1)+'%'
  el('persist').textContent=(100-n).toFixed(1)+'%'
  el('history').setAttribute('aria-label','At '+t.toFixed(2)+' hours, '+total.toFixed(1)+' total net doublings and '+(100-n).toFixed(1)+'% persisters.')
}
function redraw(){
  art(el('art'))
  if(!data)return
  population()
  plot(el('curve'),data,true)
  updateScores()
}
new ResizeObserver(redraw).observe(document.querySelector('main'))
worker.onerror=()=>{el('progress').textContent='Simulation unavailable. Reload to retry.'}
worker.onmessage=({data:d})=>{
  if(d.id!==id)return
  el('progress').textContent=d.error||''
  if(d.error)return
  data={...d,env:o.mean[1]?1/o.good:0,wrong:o.wrong}
  el('score').textContent=d.score.toFixed(2)
  el('best').textContent='Best tested rates per hour — hide '+d.peak[0].toPrecision(3)+', wake '+d.wake.toPrecision(3)+'. Gambling scores '+d.peak[1].toFixed(2)+' on the search history and '+d.gamble.toFixed(2)+' on the test history, in doublings per day.'+(data.env?' The dashed line marks how often good times end.':' The environment never changes.')
  redraw()
}
function updateScores(){
  if(!data)return
  const rho=+correlation.value/100
  const {separate,shared:all,gamble,crossing,wrong}=data
  const {score}=compareErrors(separate,all,gamble,rho)
  el('level').value=correlation.ariaValueText=percent(rho)
  shared.checked=rho===1
  el('explain').textContent='Each cell misreads '+percent(wrong)+' of signals on average. Drag the slider to change how often cells read together.'
  const marker=el('marker')
  marker.hidden=crossing==null
  if(!marker.hidden)marker.style.left=percent(crossing)
  const flip=el('flip')
  flip.textContent=crossing==null?'Load winner flip example →':rho>crossing?'Separate the readings ←':'Show the winner flip →'
  const tie=Math.abs(separate-all)<1e-8
  el('difference').textContent=crossing!=null?
    'Sensing and gambling tie at about '+percent(crossing)+' shared readings. '+(data.others[1]>gamble?'Always Normal scores higher there.':'Above that, gambling beats sensing.'):
    (tie?'Sharing has no effect here. ':'')+'Sensing and gambling do not switch places in this scenario.'
  const ranking=[['Sense',score,'sense'],['Gamble',gamble,'gamble'],['Always Normal',data.others[1],'normal']].sort((a,b)=>b[1]-a[1])
  el('bars').innerHTML=ranking.map(([name,x,cls])=>'<div class="'+cls+'">'+name+'<strong>'+x.toFixed(2)+'</strong></div>').join('')
  const margin=ranking[0][1]-ranking[1][1]
  el('winner').textContent=margin<1e-6?'The leading strategies tie.':ranking[0][0]+' leads by '+(margin<.01?'less than 0.01':margin.toFixed(2))+' doublings per day.'
  comparison(el('cross'),data,rho,score)
  el('cross').setAttribute('aria-label','Sensing goes from '+separate.toFixed(2)+' to '+all.toFixed(2)+' doublings per day. Gambling stays at '+gamble.toFixed(2)+'.')
}
preset()
const STRATEGY = {
  hedge: ['Tuned gamble', 'Cells switch at random, without reading the environment.'],
  good: ['Good · separate errors', 'Reacts in 0.5 h, misreads 5%, costs 0.02 /h.'],
  goodShared: ['Good · shared errors', 'Same sensor, one common signal.'],
  poor: ['Poor · separate errors', 'Reacts in 4 h, misreads 25%, costs 0.05 /h.'],
  poorShared: ['Poor · shared errors', 'Same slow sensor, one common signal.'],
  commit: ['Always Normal', 'No persisters at all.']
}
const CLAIM = {
  A_hedgeBeatsCommit: 'Gambling beats never persisting.',
  B_goodSensorBeatsHedge: 'The good sensor beats gambling, when each cell makes its own mistakes.',
  B_shared: 'The good sensor beats gambling, when all cells make the same mistake together.',
  C_hedgeBeatsPoorSensor: 'Gambling beats the poor sensor, with separate mistakes.',
  C_shared: 'Gambling beats the poor sensor, with shared mistakes.',
  D_rateNearGoodTimesEnding: 'The best tested hide rate is within a factor of three of how often good times end.'
}
const verdict = s => s >= 0.9 ? 'holds' : s <= 0.1 ? 'against' : 'uncertain'

async function study(){
  const box=el('study')
  const add=(parent,tag,text='',cls='')=>{const n=document.createElement(tag);n.textContent=text;if(cls)n.className=cls;parent.append(n);return n}
  try{
    const s=await results
    const scores=s.scores, keys=Object.keys(STRATEGY).filter(k=>scores[k])
    add(box,'p','A comparison “holds” in at least 90% of settings. At 10% or below we report “against”. Everything between is uncertain.')
    add(box,'p','The bars show the middle 90% of scores across settings. The dot marks the median. Spread is the typical gap between the highest and lowest scores across histories for one setting. All scores are in doublings per day.')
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
      const labelScore=add(row,'span',v.median.toFixed(1)+' ('+v.p5.toFixed(1)+' to '+v.p95.toFixed(1)+')')
      add(labelScore,'small','Spread '+v.medianRange.toFixed(2))
    }

    add(box,'p','How often each result held across settings')
    for(const [k,name] of Object.entries(CLAIM)){
      if(s.claims[k]==null)continue
      const row=add(box,'div','','claim')
      add(row,'span',name)
      add(row,'strong',(100*s.claims[k]).toFixed(1)+'% · '+verdict(s.claims[k])).style.float='none'
    }
  }catch(e){box.textContent='Study results are not available yet. You can still explore the simulation above.'}
}
const results=readResult('repeated')
study()

const questions = [
  ['In the rare-drug example, which sensor beats gambling?', ['Both','Only separate','Only shared','Neither'], 1,
    'At the same error rate, a shared mistake affects the whole population. Load the rare drug scenario to compare scores.'],
  ['If the error rate drops to zero, which sensor scores higher?', ['Separate','Shared','They tie'], 2,
    'With no mistakes the sensors make identical choices. Move Wrong readings to zero to check.']
]
function ask(index){
  const [prompt,answers,correct,why]=questions[index]
  el('question').textContent=prompt
  el('feedback').textContent=''
  const box=el('answers')
  box.replaceChildren()
  for(const [i,name] of answers.entries()){
    const button=document.createElement('button')
    button.textContent=name
    button.onclick=()=>{
      el('feedback').textContent=(i===correct?'Correct. ':'Answer — '+answers[correct]+'. ')+why
      for(const option of box.children)option.disabled=true
      box.children[correct].classList.add('primary')
      const next=document.createElement('button')
      next.textContent=index?'Try again':'Next question →'
      next.onclick=()=>ask((index+1)%questions.length)
      box.append(next)
    }
    box.append(button)
  }
}
ask(0)

const percent=n=>+(100*n).toFixed(1)+'%'
async function readResult(name){
  const response=await fetch('./results/'+name+'.json')
  if(!response.ok)throw Error(name)
  return response.json()
}
async function findings(){
  const map=await results
  const pair={wrong:map.sensors.good.wrong,...map}, j=map.errors.indexOf(pair.wrong)
  el('scope').textContent='We tried '+map.draws+' simulated settings. In each, we tuned both switching rates on one history, then averaged each strategy’s score across '+map.repeats+' new histories.'
  el('study-error').textContent=percent(pair.wrong)
  el('losses').innerHTML='<strong>'+pair.medianCostSeparate.toFixed(3)+'</strong> separate · <strong>'+pair.medianCostShared.toFixed(3)+'</strong> shared <span>median doublings lost per day</span>'
  const heat=el('heat')
  const header=(text)=>{
    const label=document.createElement('span')
    label.textContent=text
    heat.append(label)
  }
  header('Good hours')
  map.errors.forEach(e=>header(percent(e)))
  for(const bin of map.bins){
    const range=bin.from+'–'+(bin.to===60?'':'<')+bin.to+' h'
    header(range)
    bin.counts.forEach((count,i)=>{
      const cell=document.createElement('button')
      const share=count/bin.size
      cell.textContent=percent(share)
      cell.style.background='hsl(166 49% '+(95-71*share)+'%)'
      cell.style.color=share>.59?'white':'#0c302b'
      const detail=range+' of good times, '+percent(map.errors[i])+' error. The winner flipped in '+count+' of '+bin.size+' settings ('+percent(share)+').'
      cell.setAttribute('aria-label',detail)
      cell.setAttribute('aria-pressed','false')
      cell.onclick=()=>{
        heat.querySelector('[aria-pressed=true]')?.setAttribute('aria-pressed','false')
        cell.setAttribute('aria-pressed','true')
        el('bin').textContent=detail
      }
      heat.append(cell)
    })
  }
  header('All sets')
  map.totals.forEach(n=>header(percent(n/map.draws)))
  heat.querySelectorAll('button')[(map.bins.length-1)*map.errors.length+j].click()
  el('pattern').textContent='At '+percent(pair.wrong)+' error, '+map.totals[j]+' of '+map.draws+' settings changed winner. With '+percent(map.errors[j+1])+' error, that rose to '+map.totals[j+1]+'. Among the settings that flipped at '+percent(pair.wrong)+' error, the median tipping point was '+percent(map.medianFlip)+' shared readings.'
}
findings().catch(()=>{
  el('losses').textContent='Explore simulated sensor scores'
  el('heat').textContent='Map unavailable. Reload to retry.'
})
