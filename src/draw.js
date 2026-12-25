const ink='#294943',green='#08796c',mint='#b4e2d5'
function setup(canvas){
  const w=canvas.clientWidth,h=canvas.clientHeight,r=devicePixelRatio
  canvas.width=w*r
  canvas.height=h*r
  const c=canvas.getContext('2d')
  c.scale(r,r)
  return {c,w,h}
}
export function art(canvas){
  const {c,w,h}=setup(canvas)
  if(!w)return
  c.translate(w/2,h/2)
  const scale=Math.min(w/440,h/230)
  c.scale(scale,scale)
  let seed=175
  const random=()=> (seed=seed*16807%2147483647)/2147483647
  c.fillStyle=green
  for(let i=0;i<185;i++){
    const x=random()*404-202,y=random()*186-93
    c.globalAlpha=.13+random()*.35
    c.beginPath()
    c.arc(x,y,random()**4*3+.6,0,7)
    c.fill()
  }
  function cell(x,y,a,s,color){
    c.save()
    c.translate(x,y)
    c.rotate(a)
    c.scale(s,s)
    c.strokeStyle=c.fillStyle=color
    c.lineWidth=1.3
    for(let i=0;i<6;i++){
      c.globalAlpha=.7
      c.beginPath()
      c.moveTo(-51,i*6-16)
      c.bezierCurveTo(-100,-55+i*16,-90,38+i*5,-155-random()*36,random()*80-25)
      c.stroke()
    }
    for(let i=0;i<110;i++){
      const t=random()*Math.PI*2
      c.beginPath()
      const u=Math.cos(t),v=Math.sin(t),x=38*Math.sign(u)*Math.abs(u)**.45+u*28,y=v*28
      c.moveTo(x,y)
      c.quadraticCurveTo(x+u*12,y+v*10,x+u*14+random()*14-7,y+v*(8+random()*11))
      c.globalAlpha=.46
      c.stroke()
    }
    for(let i=0;i<=6;i+=3){
      c.beginPath()
      c.roundRect(-68+i,-30+i,136-2*i,60-2*i,30-i)
      c.globalAlpha=.93
      c.fillStyle=i===0?'#f9f9f3':color
      if(!i)c.fill()
      c.stroke()
      c.globalAlpha=.13
      c.fill()
    }
    c.clip()
    for(let i=0;i<3200;i++){
      c.globalAlpha=random()*.76
      c.beginPath()
      c.arc(random()*128-64,random()*52-26,random()*1.35,0,7)
      c.fill()
    }
    c.strokeStyle='#ffffed'
    c.globalAlpha=.8
    c.beginPath()
    for(let i=0;i<360;i++)c.lineTo(i/4-45+6*Math.cos(i*.29),Math.sin(i*.13)*8+Math.sin(i*.31)*6)
    c.stroke()
    c.restore()
  }
  cell(122,46,.49,.66,'#377d71')
  cell(-96,-46,.53,.48,'#589589')
  cell(36,-21,-.53,1.08,'#00695f')
}
export function plot(canvas,data,curve=false){
  const {w,h,c}=setup(canvas)
  const left=58,right=w-23,top=curve?35:36,bottom=curve?h-44:h*.57
  const points=curve?data.curve:data.points
  const values=points.map(p=>p[1])
  const start=points[0][0], end=points.at(-1)[0]
  const min=Math.min(...values)
  const max=Math.max(...values)
  const rough=Math.max(max-min,1e-4)/4, magnitude=10**Math.floor(Math.log10(rough))
  const tick=[1,2,2.5,5,10].find(n=>n*magnitude>=rough)*magnitude
  const low=Math.floor(min/tick)*tick,high=Math.max(low+tick,Math.ceil(max/tick)*tick)
  const x=t=>left+(right-left)*(curve?Math.log(t/points[0][0])/Math.log(points.at(-1)[0]/points[0][0]):(t-start)/(end-start))
  const y=v=>bottom-(v-low)/(high-low||1)*(bottom-top)
  c.fillStyle='#49645e'
  c.font='12px system-ui'
  c.textAlign='right'
  for(let i=0;i<=Math.round((high-low)/tick);i++){
    const v=low+i*tick
    c.fillText(+v.toFixed(4),left-8,y(v)+4)
    c.fillStyle='#e2e8e3'
    c.fillRect(left,y(v),right-left,1)
    c.fillStyle='#49645e'
  }
  c.textAlign='center'
  const count=w<480?4:8
  const ticks=curve?(w<480?[.00001,.001,.1,3]:[.00001,.0001,.001,.01,.1,1,3]):Array.from({length:count+1},(_,i)=>start+i*(end-start)/count)
  const zoom=!curve&&end-start<400
  for(const t of ticks)c.fillText(zoom?+((t-start).toPrecision(3)):t,x(t),h-25)
  c.fillText(curve?'Hide rate (per hour)':zoom?'Hours since drug arrived':'Time (hours)',(left+right)/2,h-3)
  c.save()
  c.translate(10,(top+bottom)/2)
  c.rotate(-Math.PI/2)
  c.fillText(curve?'Doublings per day':'Net doublings',0,0)
  c.restore()
  if(!curve){
    for(const [a,b,e] of data.bands){
      if(a>=end||b<=start)continue
      c.fillStyle=e?ink:mint
      const width=Math.max(e?1:0,x(b)-x(a))
      c.fillRect(x(a),2,width,15)
      if(e){
        c.save()
        c.beginPath()
        c.rect(x(a),2,width,15)
        c.clip()
        c.strokeStyle='#8da49c'
        c.beginPath()
        for(let u=x(a);u<x(b)+15;u+=6){
          c.moveTo(u,2)
          c.lineTo(u-15,17)
        }
        c.stroke()
        c.restore()
      }
    }
    const base=h-44, upper=bottom+24
    const share=f=>base-(base-upper)*f
    c.save()
    c.translate(10,(base+upper)/2)
    c.rotate(-Math.PI/2)
    c.fillText('Persisters',0,0)
    c.restore()
    c.textAlign='right'
    c.fillStyle='#49645e'
    for(const f of [0,.5,1]){
      c.fillText(f*100+'%',left-8,share(f)+4)
      c.fillStyle='#e2e8e3'
      c.fillRect(left,share(f),right-left,1)
      c.fillStyle='#49645e'
    }
    c.beginPath()
    for(const [t,,normal] of points)c.lineTo(x(t),share(1-normal))
    c.strokeStyle='#9f6425'
    c.lineWidth=1.8
    c.stroke()
    c.lineTo(right,base)
    c.lineTo(left,base)
    c.fillStyle='#d6a45640'
    c.fill()
  }
  c.beginPath()
  for(const [t,v] of points)c.lineTo(x(t),y(v))
  c.strokeStyle=green
  c.lineWidth=curve?3:2
  c.stroke()
  if(curve){
    if(data.env){
      const pos=x(data.env)
      c.setLineDash([5,4])
      c.strokeStyle=ink
      c.lineWidth=1.5
      c.beginPath();c.moveTo(pos,24);c.lineTo(pos,bottom);c.stroke()
      c.fillText('Environment',Math.min(w-45,pos),15)
    }
    c.setLineDash([])
    c.beginPath()
    c.arc(x(data.peak[0]),y(data.peak[1]),6,0,7)
    c.fillStyle=green;c.fill()
    c.strokeStyle='white';c.lineWidth=2;c.stroke()
  }
}

// Expected log growth interpolates between independent and shared readings.
export function comparison(canvas,{separate,shared,gamble,crossing},rho,score){
  const {c,w,h}=setup(canvas)
  const left=48,right=w-20,top=14,bottom=h-29
  const min=Math.min(separate,shared,gamble),max=Math.max(separate,shared,gamble)
  const x=r=>left+r*(right-left)
  const y=s=>max===min?(top+bottom)/2:top+(max-s)/(max-min)*(bottom-top)
  function line(x0,y0,x1,y1,color,width,dash=[]){
    c.beginPath()
    c.moveTo(x0,y0);c.lineTo(x1,y1)
    c.setLineDash(dash)
    c.strokeStyle=color;c.lineWidth=width;c.stroke()
  }
  c.font='12px system-ui'
  c.textAlign='right'
  c.fillStyle='#d2e7dd'
  for(const val of new Set([min,(min+max)/2,max])){
    c.fillText(val.toFixed(2),left-8,y(val)+4)
    line(left,y(val),right,y(val),'#ffffff25',1)
  }
  c.textAlign='center'
  for(const v of [0,.25,.5,.75,1])c.fillText(v*100+'%',x(v),h-7)
  line(left,y(separate),right,y(shared),'#7ce5c2',3)
  line(left,y(gamble),right,y(gamble),'#ffd086',2.5,[7,4])
  if(crossing!=null){
    line(x(crossing),y(gamble),x(crossing),bottom+4,'#fff9',1,[3,4])
    c.fillStyle='#ffd086'
    c.fillRect(x(crossing)-4,y(gamble)-4,8,8)
  }
  line(x(rho),y(score),x(rho),bottom+4,'#7ce5c2',1)
  c.beginPath();c.arc(x(rho),y(score),6,0,2*Math.PI)
  c.fillStyle='#7ce5c2';c.fill();c.strokeStyle='white';c.lineWidth=2;c.stroke()
}
