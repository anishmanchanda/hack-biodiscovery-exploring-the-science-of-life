import {rng,sequence,build,step,grow} from './model.js'

export function compare({growth,delay,wrong,cost},seq){
  let normal=0,sensor=0,p=1,time=0
  for(const [env,t] of seq){
    const [a,b]=growth[env], lag=Math.min(delay,t)
    normal+=a*t
    sensor+=(p*a+(1-p)*b)*lag-cost*t
    if(t>delay) p=env?wrong:1-wrong
    sensor+=(p*a+(1-p)*b)*(t-lag)
    time+=t
  }
  const scale=24/time/Math.LN2
  return [sensor*scale,normal*scale]
}

export function history(o,seq){
  let v=[.5,.5],time=0,total=0
  const points=[[0,0,.5]],bands=[]
  for(const [env,t] of seq){
    const end=Math.min(400,time+t), A=build(o,env)
    bands.push([time,end,env])
    while(time<end){
      const next=Math.min(end,time+.25)
      v=step(A,v,next-time)
      const sum=v[0]+v[1]
      total+=Math.log2(sum)
      v=[v[0]/sum,v[1]/sum]
      time=next
      points.push([time,total,v[0]])
    }
    if(time>=400) break
  }
  return {points,bands}
}

let latest,cache
if(typeof self!=='undefined') self.onmessage=async({data:{id,o}})=>{
  latest=id
  if(!o)return
  try{
    const key=JSON.stringify([o.mean,o.growth])
    const seq=o.mean[1]?sequence(o,rng(7),3000):[[0,3000]]
    // Split long intervals to keep population sizes representable.
    const chunks=seq.flatMap(([e,t])=>{
      const n=Math.ceil(t/50)
      return Array.from({length:n},()=>[e,t/n])
    })
    const options=s=>({growth:o.growth,switch:[s,5*s]})
    const score=s=>grow(options(s),chunks).perDay
    postMessage({id,score:score(o.rate),...history(options(o.rate),seq)})
    if(cache?.key!==key){
      const curve=[]
      for(let i=0;i<=60;i++){
        await new Promise(resolve=>setTimeout(resolve,0))
        if(id!==latest)return
        const s=.001*3000**(i/60)
        curve.push([s,score(s)])
        postMessage({id,progress:Math.round((i+1)/61*100)})
      }
      cache={key,curve}
    }
    postMessage({id,curve:cache.curve,others:compare(o,seq)})
  }catch(error){if(id===latest)postMessage({id,error:error.message})}
}
