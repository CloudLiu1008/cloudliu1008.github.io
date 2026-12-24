// A height field sampled along receding scan lines. Foreground ridges mask distant points.
function landscape(ctx,w,h,t,mx,my) {
  ctx.clearRect(0,0,w,h)
  const mid = 0.68 + Math.sin(t*0.17)*0.018
  const wash = ctx.createRadialGradient(w*mid,h*.47,0,w*mid,h*.47,w*.51)
  wash.addColorStop(0,'#1b3937')
  wash.addColorStop(1,'#0a1012')
  ctx.fillStyle=wash
  ctx.fillRect(0,0,w,h)
  ctx.lineWidth=.8
  for(let x=36; x<w; x+=64){
    for(let y=24;y<h;y+=64){
      ctx.fillStyle='#749b9a38'
      ctx.fillRect(x,y,1,1)
      if((x-36)%256===0&&(y-24)%192===0) {
        ctx.fillRect(x-3,y,7,1)
        ctx.fillRect(x,y-3,1,7)
      }
    }
  }
  const beam = (t*.07+.62)%1.2-.1
  const count = Math.min(204, Math.ceil(w/5))
  const rows = Math.min(100, Math.round(h/5))
  const step = w/count
  const bell = x=>Math.exp(-x*x)
  const drift = .014*Math.sin(t*.47)+.035*(mx-.5)
  for(let j=0;j<=rows;j++){
    const v=j/rows, points=[]
    const main=bell((v-.41)*4), left=bell((v-.29)*6), right=bell((v-.6)*5)
    const shade=ctx.createLinearGradient(0,0,w,0)
    shade.addColorStop(0,'#497476')
    shade.addColorStop(.45,'#85bfb2')
    shade.addColorStop(.69,'#cff884')
    shade.addColorStop(1,'#71baba')
    ctx.beginPath()
    for(let i=-1;i<=count+1;i++){
      const u=i/count, x=u+drift+v*.14
      const grain=.035*Math.sin(x*27+v*8+t*.32)+.018*Math.sin(x*47-v*13)+.009*Math.sin(x*79+v*9)
      const rise=main*.46*bell((x-.726)*7.9)+left*.24*bell((x-.47)*7.3)
        +right*.36*bell((x-.98)*7)+.18*bell((x-.37)*6)*bell((v-.69)*6)
      const y=h*(.40+v*.56-rise+grain*(.4+rise*2)+.043*Math.sin(v*10+u*7+t*.3)
        +.04*(my-.5)-.032*bell((u-mx)*7)*bell((v-my)*5))
      ctx.lineTo(i*step,y)
      points.push(y)
    }
    ctx.lineTo(w+step,h*2)
    ctx.lineTo(-step,h*2)
    ctx.fillStyle='#0c181a'
    ctx.fill()
    ctx.strokeStyle=shade
    ctx.globalAlpha=j%5===0?.58:.16
    ctx.stroke()
    ctx.fillStyle=shade
    for(let i=0;i<points.length;i++){
      const x=(i-1)*step,y=points[i],lit=Math.abs(x/w-beam)<.028
      ctx.globalAlpha=lit?1:.53+.44*Math.cos(v*2)
      const r=lit?2.5:1.6
      ctx.fillRect(x-r/2,y-r/2,r,r)
    }
    ctx.globalAlpha=1
  }
  const scan=ctx.createLinearGradient((beam-.07)*w,0,beam*w,0)
  scan.addColorStop(0,'#c6ff7000')
  scan.addColorStop(1,'#c6ff701c')
  ctx.fillStyle=scan
  ctx.fillRect((beam-.07)*w,.16*h,.07*w,h*.72)
  ctx.fillStyle='#c8fc9060'
  ctx.fillRect(beam*w,h*.16,1,h*.72)
}

if(typeof document!=='undefined'){
  const canvas=document.querySelector('#terrain')
  const ctx=canvas.getContext('2d')
  const button=document.querySelector('#motion')
  const reduce=matchMedia('(prefers-reduced-motion: reduce)')
  let paused=reduce.matches, visible=true, frame=0, last=0, time=0
  let w,h, x=.5, y=.5, tx=x, ty=y
  const draw=()=>landscape(ctx,w,h,time,x,y)
  function tick(now){
    if(now-last>=50){
      time+=Math.min(.1,(now-last)/1000)
      last=now
      x+=(tx-x)*.13
      y+=(ty-y)*.13
      draw()
    }
    frame=requestAnimationFrame(tick)
  }
  function sync(){
    cancelAnimationFrame(frame)
    button.setAttribute('aria-pressed',String(paused))
    button.title=paused?'恢复动效':'暂停动效'
    button.setAttribute('aria-label',button.title)
    if(visible&&!paused&&!document.hidden) frame=requestAnimationFrame(tick)
  }
  new ResizeObserver(()=>{
    w=canvas.clientWidth
    h=canvas.clientHeight
    const ratio=Math.min(devicePixelRatio,1.6)
    canvas.width=w*ratio
    canvas.height=h*ratio
    ctx.setTransform(ratio,0,0,ratio,0,0)
    draw()
  }).observe(canvas)
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()}).observe(canvas)
  button.onclick=()=>{paused=!paused;sync()}
  canvas.parentElement.onpointermove=e=>{
    const box=canvas.getBoundingClientRect()
    tx=Math.max(0,(e.clientX-box.left)/box.width)
    ty=(e.clientY-box.top)/box.height
  }
  document.addEventListener('visibilitychange',sync)
  reduce.onchange=e=>{paused=e.matches;sync()}
  sync()
}
