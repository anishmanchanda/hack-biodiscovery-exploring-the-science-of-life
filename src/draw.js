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
  const left=51,right=w-15,top=curve?35:32,bottom=h-44
  const points=curve?data.curve:data.points
  const values=points.map(p=>p[1])
  const min=curve?Math.min(...values):Math.min(0,...values)
  const max=curve?Math.max(...values):Math.max(0,...values)
  const rough=(max-min||1)/4, magnitude=10**Math.floor(Math.log10(rough))
  const tick=[1,2,2.5,5,10].find(n=>n*magnitude>=rough)*magnitude
  const low=Math.floor(min/tick)*tick,high=Math.ceil(max/tick)*tick|| (low===0?tick:0)
  const x=t=>left+(right-left)*(curve?Math.log(t/points[0][0])/Math.log(points.at(-1)[0]/points[0][0]):t/400)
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
  const ticks=curve?(w<480?[.00001,.001,.1,3]:[.00001,.0001,.001,.01,.1,1,3]):Array.from({length:w<480?5:9},(_,i)=>i*(w<480?100:50))
  for(const t of ticks)c.fillText(t,x(t),bottom+18)
  c.fillText(curve?'Switching rate (per hour)':'Time (hours)',(left+right)/2,h-3)
  c.save()
  c.translate(11,(top+bottom)/2)
  c.rotate(-Math.PI/2)
  c.fillText(curve?'Doublings per day':'Net doublings',0,0)
  c.restore()
  if(!curve){
    for(const [a,b,e] of data.bands){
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
    const pattern=document.createElement('canvas')
    pattern.width=pattern.height=6
    const ctx=pattern.getContext('2d')
    ctx.fillStyle='#ede0c6'
    ctx.fillRect(0,0,6,6)
    ctx.strokeStyle='#bba987'
    ctx.beginPath()
    ctx.moveTo(0,6);ctx.lineTo(6,0);ctx.stroke()
    for(const full of [true,false]){
      c.beginPath()
      c.moveTo(left,y(0))
      for(const [t,v,f] of points)c.lineTo(x(t),y(full?v:v*f))
      c.lineTo(right,y(0))
      c.fillStyle=full?c.createPattern(pattern,'repeat'):green
      c.fill()
    }
  }
  c.beginPath()
  for(const [t,v] of points)c.lineTo(x(t),y(v))
  c.strokeStyle=curve?green:ink
  c.lineWidth=curve?3:1.4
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
