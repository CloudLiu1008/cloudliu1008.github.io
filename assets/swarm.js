// A small drawing timeline for this portfolio's real elements. No DOM snapshots.
;(() => {
  const hero = document.querySelector('.hero')
  const canvas = hero.querySelector('#terrain')
  const draw = typeof createTerrain==='function' ? createTerrain(canvas) : () => {}
  const motion = document.querySelector('#motion')
  const replay = document.querySelector('#rebuild')
  const exit = document.querySelector('#exit-rebuild')
  const reduce = matchMedia('(prefers-reduced-motion: reduce)')
  const mobile = matchMedia('(max-width:680px)')
  const layer = document.createElement('div')
  layer.className = 'swarm-layer'
  layer.setAttribute('aria-hidden', 'true')
  hero.append(layer)

  const options = hero.querySelector('.swarm-options')
  const countControl = document.querySelector('#cursor-count')
  const rateControl = document.querySelector('#draw-speed')
  const duration = 8.4
  let count = Number(countControl.value), rate = Number(rateControl.value)
  // Home positions in the free space over the terrain, independent of text width.
  const team = [
    ['Kiwi','#c3f476',.56,.17], ['Pixel','#7ce4df',.15,.39],
    ['Mesh','#ffb58c',.86,.62], ['Type','#ebc1ff',.23,.77],
    ['Flow','#97c6ff',.86,.15], ['Grid','#fbd585',.55,.66],
    ['CSS','#f9acbf',.06,.65], ['Vue','#75dbb2',.74,.42],
    ['Web','#92c9fb',.40,.49], ['SQL','#e5eb98',.96,.33],
    ['Node','#c4f07e',.27,.17], ['Code','#ff9674',.37,.94],
    ['API','#88c3fe',.67,.86], ['Git','#ffaaa2',.43,.045],
    ['Java','#f7cb89',.06,.21], ['Data','#93e1d9',.96,.90],
    ['Cloud','#ccadf1',.46,.34], ['AI','#c1f48c',.06,.91],
    ['PLC','#e39abd',.33,.64], ['DOM','#94dcef',.61,.48],
    ['App','#fbea90',.72,.045], ['UI','#91edba',.84,.92],
    ['SDK','#ffb598',.98,.04], ['RAG','#b5baff',.13,.055]
  ]
  const clamp = (n, low=0, high=1) => Math.max(low, Math.min(high,n))
  const mix = (a,b,k) => a+(b-a)*k
  const ease = t => t*t*(3-2*t)
  const at = (x,y) => 'translate3d('+x+'px,'+y+'px,0) scale(var(--size,1))'

  function marker(i) {
    const mark = document.createElement('div')
    mark.className = 'swarm-mark'
    mark.setAttribute('aria-hidden','true')
    mark.style.setProperty('--pen', team[i][1])
    const tag = document.createElement('span')
    tag.textContent = team[i][0]
    mark.append(tag)
    return mark
  }
  const pens = team.map(([,color],i) => {
    const mark = marker(i)
    const guide = document.createElement('div')
    guide.className = 'swarm-guide'
    guide.style.setProperty('--pen',color)
    guide.hidden = true
    layer.append(guide,mark)
    return {mark,guide,x:0,y:0}
  })
  let paused = reduce.matches, visible = true, building = false, wasPaused = false
  let frame, last, painted, seconds = 0, intro = null
  let width, height, map, textEdge
  const mouse = {x:.5, y:.5, tx:.5, ty:.5, weight:0, over:false}

  function configure() {
    const named = width<1000 ? 3 : 6
    pens.forEach(({mark,guide},i)=>{
      mark.hidden = i>=count
      if (mark.hidden) guide.hidden = true
      mark.classList.toggle('assist',i>=named)
      mark.style.setProperty('--heading',((i*31)%71-35)+'deg')
    })
  }

  function perch(i) {
    const phone = mobile.matches
    const [, ,u,v] = team[i]
    const phase = seconds*(.43+(i%4)*.06)+i*2.4
    const dx = Math.sin(phase)*.022+Math.cos(phase*.6)*.012
    const dy = Math.cos(phase*.95)*.028
    const a = phone ? 12 : textEdge
    const b = width-(phone ? 66 : 82)
    const c = phone ? map.y+38 : 24
    const d = height-(phone ? 144 : 119)
    let x = mix(a,b,u+dx), y = mix(c,d,v+dy)
    if (!phone && mouse.weight>.001) {
      const cx = clamp(map.x+map.w*mouse.x,a,b)
      const cy = clamp(map.y+map.h*mouse.y,c,d)
      // Contract the formation around the pointer while preserving the spacing
      // between named cursors. The smaller arrows circle at different radii.
      const orbit = i>=6 ? (16+4*(i%5)) : 0
      const weight = mouse.weight*(width<1000 ? .50 : .75)
      x += (cx-x+orbit*Math.cos(phase))*weight
      y += (cy-y+orbit*Math.sin(phase))*weight
    }
    return [clamp(x,a,b),clamp(y,c,d)]
  }
  function place(pen,x,y) {
    pen.x = x
    pen.y = y
    pen.mark.classList.toggle('above',y>height-46)
    pen.mark.classList.toggle('inward',x>width-76)
    pen.mark.style.transform = at(x,y)
  }
  function measure() {
    const box = hero.getBoundingClientRect()
    const rect = canvas.getBoundingClientRect()
    width = box.width
    height = box.height
    textEdge = Math.max(...[...hero.querySelectorAll('.hero-inner p, .hero-links a')].map(el=>el.getBoundingClientRect().right))+12
    configure()
    map = {x:rect.left-box.left,y:rect.top-box.top,w:rect.width,h:rect.height}
    draw(seconds,mouse.x,mouse.y)
    pens.forEach((pen,i)=>place(pen,...perch(i)))
  }

  // A mask preserves the full hit area of each link, even mid-draw.
  function reveal(kind) {
    if (kind==='type') return {clipPath:['inset(0 100% 0 0)','inset(0 0% 0 0)']}
    if (kind==='sweep') return {clipPath:['inset(0 '+(mobile.matches?78:72)+'% 0 0)','inset(0 0% 0 0)']}
    if (!('maskSize' in hero.style)) return {opacity:[0,1]}
    const fill = 'linear-gradient(#000, #000)'
    return {maskImage:[fill,fill],maskRepeat:['no-repeat','no-repeat'],
      maskSize:[kind==='box'?'0% 0%':'0% 100%','100% 100%']}
  }

  // Use the browser's real line breaks to reveal the paragraph one character
  // at a time, without inserting spans or changing its accessible text.
  function typeParagraph(task) {
    const text = task.node.firstChild, range = document.createRange()
    const bounds = task.node.getBoundingClientRect()
    const stops = [{x:0,y:0}]
    for (let i=0; i<text.length; i++) {
      range.setStart(text,i)
      range.setEnd(text,i+1)
      const rect = range.getBoundingClientRect()
      stops.push({x:rect.right-bounds.left,y:rect.top-bounds.top})
    }
    task.stops = stops
    task.lineHeight = parseFloat(getComputedStyle(task.node).lineHeight)
    return stops.map(({x,y})=>{
      const top = Math.max(0,y-4)+'px', bottom = (y+task.lineHeight-3)+'px'
      return {clipPath:'polygon(0 0,100% 0,100% '+top+','+x+'px '+top+','+x+'px '+bottom+',0 '+bottom+')',easing:'steps(1,end)'}
    })
  }

  function begin() {
    finish()
    const base = hero.getBoundingClientRect()
    const tracks = team.map(()=>[])
    function job(i,selector,start,end,kind) {
      const node = hero.querySelector(selector)
      const box = node.getBoundingClientRect()
      if (!box.width) return
      let x = box.left-base.left, y = box.top-base.top
      let w = box.width, h = box.height
      if (kind==='sweep') {
        const offset = Math.max(12-x, w*(mobile.matches ? .22 : .28))
        x+=offset
        y+=h*.09
        w=Math.min(w-offset,width-x-20)
        h*=mobile.matches ? .50 : .72
      }
      tracks[i].push({node,kind,x,y,w,h,start,end})
    }
    job(0,'h1 span',1.25,2.80,'type')
    job(1,'.identity',.82,1.97,'line')
    job(1,'.hero-inner p',3.36,6.42,'paragraph')
    job(2,'#terrain',1.48,6.65,'sweep')
    job(3,'h1 em',2.47,4.02,'type')
    job(4,'.hero-links a:first-child',3.78,4.65,'box')
    job(count>=8 ? 6 : 4,'.hero-links a:nth-child(2)',4.83,5.67,'box')
    job(count>=10 ? 8 : 4,'.hero-links a:last-child',5.84,6.52,'line')
    job(5,'.stats a:first-child',5.06,5.70,'line')
    job(count>=8 ? 7 : 5,'.stats a:nth-child(2)',5.86,6.49,'line')
    job(count>=10 ? 9 : 5,'.stats a:last-child',6.64,7.29,'line')

    // All stations use a common clock, including live speed changes.
    const clock = layer.animate({opacity:[1,1]},duration*1000)
    const animations = [clock]
    for (const track of tracks) for (const task of track) {
      const {node,kind,start,end} = task
      const easing = kind==='type' ? 'steps('+node.textContent.length+',end)' :
        kind==='paragraph' ? 'linear' : 'cubic-bezier(.3333,0,.6667,1)'
      const keys = kind==='paragraph' ? typeParagraph(task) : reveal(kind)
      task.reveal = node.animate(keys,{duration:(end-start)*1000,delay:start*1000,easing,fill:'backwards'})
      animations.push(task.reveal)
    }
    animations.forEach(a=>a.playbackRate=rate)
    layer.classList.add('drawing')
    intro = {tracks,clock,animations}
  }
  function finish() {
    if (!intro) return
    for (const animation of intro.animations) animation.cancel()
    pens.forEach((pen,i)=>{
      pen.guide.hidden = true
      place(pen,...perch(i))
    })
    layer.classList.remove('drawing')
    intro = null
  }
  function trace(pen,task) {
    const {x,y,w,h,kind} = task
    const type = kind==='type', box = kind==='box', sweep = kind==='sweep'
    const timing = task.reveal.effect.getComputedTiming()
    const progress = timing.progress==null ? 1 : timing.progress
    const guide = pen.guide
    guide.hidden = false
    if (task.stops) {
      const stop = task.stops[Math.floor(progress*(task.stops.length-1))]
      guide.className = 'swarm-guide caret'
      guide.style.transform = at(x+stop.x,y+stop.y)
      guide.style.width = '0px'
      guide.style.height = task.lineHeight*.74+'px'
      return place(pen,x+stop.x,y+stop.y+task.lineHeight*.60)
    }
    const dx = w*progress, dy = h*(box?progress:1)
    guide.className = 'swarm-guide'+(type?' caret':sweep?' sweep':'')
    guide.style.transform = at(x,y)
    guide.style.width = dx+'px'
    guide.style.height = dy+'px'
    if (box || sweep) guide.dataset.size = Math.round(dx)+' × '+Math.round(dy)
    else guide.removeAttribute('data-size')
    place(pen,x+dx,y+dy*(type ? .72 : sweep ? .55 : 1))
  }

  function orbit(i,time) {
    // Space the labelled pointers apart even on a short phone viewport.
    const angle = 2*Math.PI*(i*5%count)/count + time*.95
    const radius = (i%2===0 ? .75 : 1) + Math.sin(i+time*2)*.1
    const a = mobile.matches ? 18 : textEdge, b = width-60
    const cx = (a+b)/2, cy = mobile.matches ? Math.min(height*.43,innerHeight*.45) : height*.42
    return [cx+(b-a)*.43*radius*Math.cos(angle),cy+(mobile.matches ? 80 : height*.28)*radius*Math.sin(angle)]
  }

  function choreograph(pen,i,time) {
    const guide = pen.guide
    guide.hidden = true
    const home = perch(i)
    const spread = ease(clamp((time-.42-i*.025)/1.62))
    const ring = orbit(i,time)
    const x = mix(ring[0],home[0],spread), y = mix(ring[1],home[1],spread)
    const track = intro.tracks[i]
    let previous = 0, fromX = x, fromY = y
    for (const task of track) {
      const {start,end,kind} = task
      const edge = task.y+task.h*(kind==='box' || kind==='paragraph' ? 0 : kind==='type' ? .72 : kind==='sweep' ? .55 : 1)
      if (time<start) {
        const depart = previous || Math.max(.18,start-.91)
        const f = ease(clamp((time-depart)/(start-depart)))
        return place(pen,mix(fromX,task.x,f),mix(fromY,edge,f)-Math.sin(f*Math.PI)*24)
      }
      if (time<end) return trace(pen,task)
      const stop = task.stops && task.stops[task.stops.length-1]
      fromX = task.x+(stop ? stop.x : task.w)
      fromY = stop ? task.y+stop.y+task.lineHeight*.6 : kind==='box' ? task.y+task.h : edge
      previous = end
    }
    if (previous) {
      const f = ease(clamp((time-previous)/1.1))
      return place(pen,mix(fromX,x,f),mix(fromY,y,f)-Math.sin(f*Math.PI)*45)
    }
    // Supporting pointers pull alignment guides across the terrain in pairs.
    const stage = i-10
    const elapsed = time-(1.2+stage*.54)
    if (stage>=0 && stage<10 && elapsed>0 && elapsed<2.14 && !mobile.matches) {
      const f = ease(clamp(elapsed/1.48))
      const fade = ease(clamp((2.14-elapsed)/.66))
      const vertical = stage%2===1
      const edgeX = vertical ? x : mix(textEdge,width-58,f)
      const edgeY = vertical ? mix(height*.10,height*.76,f) : y
      guide.hidden = false
      guide.className = 'swarm-guide ruler'
      guide.style.transform = at(vertical?x:textEdge,vertical?height*.10:y)
      guide.style.width = (vertical?1:edgeX-textEdge)+'px'
      guide.style.height = (vertical?edgeY-height*.10:1)+'px'
      guide.style.opacity = .45*fade
      const pull = ease(clamp(elapsed/.35))*fade
      return place(pen,mix(x,edgeX,pull),mix(y,edgeY,pull))
    }
    place(pen,x,y)
  }
  function tick(now) {
    const dt = Math.min(.06,Math.max(0,(now-last)/1000))
    last = now
    seconds += dt*rate
    const damp = 1-Math.exp(-6*dt)
    mouse.x = mix(mouse.x,mouse.tx,damp)
    mouse.y = mix(mouse.y,mouse.ty,damp)
    mouse.weight = mix(mouse.weight,mouse.over ? .72 : 0,damp)
    if (now-painted>=48) {
      draw(seconds,mouse.x,mouse.y)
      painted = now
    }
    const time = intro ? intro.clock.currentTime/1000 : 0
    for (let i=0;i<count;i++) {
      const pen = pens[i]
      if (intro) choreograph(pen,i,time)
      else {
        const [x,y] = perch(i)
        const k = 1-Math.exp(-(10-(i%6))*dt)
        place(pen,mix(pen.x,x,k),mix(pen.y,y,k))
      }
    }
    if (intro && time>=duration-.001) finish()
    frame = requestAnimationFrame(tick)
  }
  function sync() {
    cancelAnimationFrame(frame)
    motion.setAttribute('aria-pressed',String(paused))
    motion.title = paused?'恢复动效':'暂停动效'
    motion.setAttribute('aria-label',motion.title)
    if (paused || !visible) {
      finish()
    } else if (!document.hidden) {
      last = painted = performance.now()
      frame = requestAnimationFrame(tick)
    }
  }
  hero.addEventListener('pointermove',e=>{
    if (paused || e.pointerType==='touch') return
    const box = canvas.getBoundingClientRect()
    mouse.tx = clamp((e.clientX-box.left)/map.w)
    mouse.ty = clamp((e.clientY-box.top)/map.h)
    mouse.over = !mobile.matches && mouse.tx>.39 && mouse.ty>.08 && mouse.ty<.82
  },{passive:true})
  hero.addEventListener('pointerleave',()=>{
    mouse.tx = mouse.ty = .5
    mouse.over = false
  })

  // Both the first visit and manual replay draw each visible block once. Observe
  // artwork and copy separately: they stack vertically on a phone.
  const effects = new Map()
  const busy = new Set()
  const pending = new Set()
  const blocks = document.querySelectorAll('.heading,.feature .art,.feature .copy,.practice,.filters,.row,.bio,.contact')
  let observer, drawn = new Set(), started = false
  const canAnimate = typeof Element.prototype.animate === 'function'
  const canObserve = typeof IntersectionObserver === 'function'

  function ink(node,i,delay) {
    const rect = node.getBoundingClientRect()
    busy.add(i)
    const pen = marker(i)
    const small = i>=3 || node.matches('.row')
    if (small) pen.classList.add('assist')
    const span = Math.min(rect.width,document.documentElement.clientWidth-rect.left-(small?25:76))
    const box = node.matches('.art,.practice,.filters')
    const y = rect.top+window.scrollY+rect.height*(box ? .80 : .56)
    const startY = box ? rect.top+window.scrollY : y-9
    const x = rect.left
    const duration = (box ? 1640 : 1280)/rate
    delay /= rate
    document.body.append(pen)
    const scale = mobile.matches ? (small ? .73 : .92) : (small ? .74 : 1)
    const position = (x,y) => 'translate3d('+x+'px,'+y+'px,0) scale('+scale+')'
    const movement = pen.animate([
      {transform:position(x,startY),opacity:0},
      {transform:position(x+span*.06,startY),opacity:1,offset:.12},
      {transform:position(x+span,y),opacity:1,offset:.85},
      {transform:position(x+span,y-14),opacity:0}
    ],{duration,delay,easing:'ease-in-out',fill:'both'})
    const content = node.animate(reveal(box?'box':'line'),
      {duration:duration*.88,delay,easing:'ease-in-out',fill:'backwards'})
    function clear() {
      effects.delete(node)
      busy.delete(i)
      movement.onfinish = null
      movement.cancel()
      content.cancel()
      pen.remove()
    }
    effects.set(node,clear)
    movement.onfinish = () => {
      clear()
      drain()
    }
  }

  function drain() {
    if (!observer || paused || document.hidden) return
    let n = 0
    for (const node of pending) {
      if (busy.size>=Math.min(count,mobile.matches ? 5 : 10)) break
      pending.delete(node)
      const rect = node.getBoundingClientRect()
      if (!rect.width || rect.bottom<=65 || rect.top>=innerHeight) continue
      // Leave focused controls and the destination of a deep link readable.
      if (!node.matches(':focus-within') && !node.closest(':target.row')) {
        const preferred = node.matches('.art') ? 2 : node.matches('.copy') ? 0 : 1
        const pen = busy.has(preferred) ? team.findIndex((_,i)=>!busy.has(i)) : preferred
        ink(node,pen,Math.min(n++,4)*105)
      }
      drawn.add(node)
      observer.unobserve(node)
    }
  }
  function stopWatching() {
    if (observer) observer.disconnect()
    observer = null
    pending.clear()
    for (const clear of effects.values()) clear()
  }
  function watchWork() {
    if (observer || !canObserve || !canAnimate || paused || document.hidden) return
    observer = new IntersectionObserver((entries,source)=>{
      if (source!==observer) return
      for (const {target,isIntersecting,intersectionRatio} of entries) {
        if (isIntersecting && intersectionRatio>=.22) pending.add(target)
        else pending.delete(target)
      }
      drain()
    },{rootMargin:'-64px 0px -4% 0px',threshold:[0,.22]})
    for (const node of blocks) if (!drawn.has(node)) observer.observe(node)
  }
  function tour(on) {
    if (on) wasPaused = paused
    else if (building) paused = wasPaused
    building = on
    stopWatching()
    finish()
    replay.textContent = on?'结束重绘':'重绘页面'
    replay.title = on?'结束重绘 (Esc)':'让光标重新绘制首页，向下滚动可继续观看'
    replay.setAttribute('aria-pressed',String(on))
    exit.hidden = !on || visible
    if (on) {
      paused = false
      drawn.clear()
      begin()
      watchWork()
    } else {
      // An explicit stop skips the remaining blocks for this pass.
      drawn = new Set(blocks)
    }
    sync()
  }
  function pause(on) {
    if (on && building) tour(false)
    paused = on
    if (on) stopWatching()
    else watchWork()
    sync()
  }
  function activate(e) {
    // A touch starts both taps and scrolls. Only actual interactions should
    // reveal a control early. A finger moving the page must not stop drawing.
    if (options.contains(e.target) || !e.target.closest('a,button,input,select,summary')) return
    if (hero.contains(e.target) && !e.target.closest('.map-control')) finish()
    for (const [node,clear] of effects) if (node.contains(e.target)) clear()
    drain()
  }
  countControl.onchange = () => {
    count = Number(countControl.value)
    configure()
    pens.forEach((pen,i)=>place(pen,...perch(i)))
  }
  rateControl.onchange = () => {
    rate = Number(rateControl.value)
    if (intro) intro.animations.forEach(a=>{
      if (a.updatePlaybackRate) a.updatePlaybackRate(rate)
      else a.playbackRate = rate
    })
  }
  replay.onclick = () => tour(!building)
  exit.onclick = () => tour(false)
  motion.onclick = () => pause(!paused)
  document.addEventListener('keydown',e=>{
    if (e.key==='Escape' && (building || intro || effects.size) && !e.target.closest('input,select')) tour(false)
  })
  document.addEventListener('focusin',activate)
  document.addEventListener('click',activate)
  function startVisible() {
    if (document.hidden) {
      stopWatching()
      if (intro) for (const animation of intro.animations) {
        if (animation.playState==='running') animation.pause()
      }
    } else {
      if (!started) {
        started = true
        if (!paused && canAnimate && (!location.hash || location.hash==='#top') && window.scrollY<=2) begin()
      } else if (intro) {
        for (const animation of intro.animations) if (animation.playState==='paused') animation.play()
      }
      watchWork()
    }
    sync()
  }
  document.addEventListener('visibilitychange',startVisible)
  window.addEventListener('pageshow',startVisible)
  const changeMotion = e=>pause(e.matches)
  if (reduce.addEventListener) reduce.addEventListener('change',changeMotion)
  else reduce.addListener(changeMotion)
  function resize() {
    if (Math.abs(width-hero.offsetWidth)<=.5 && Math.abs(height-hero.offsetHeight)<=.5) return
    const rotated = Math.abs(width-hero.offsetWidth)>40
    const elapsed = intro && intro.clock.currentTime
    finish()
    stopWatching()
    measure()
    if (elapsed!=null && !rotated && visible && !paused && !document.hidden) {
      begin()
      for (const animation of intro.animations) animation.currentTime = elapsed
    }
    watchWork()
  }
  if (typeof ResizeObserver==='function') new ResizeObserver(resize).observe(hero)
  else window.addEventListener('resize',resize)
  if (canObserve) new IntersectionObserver(([entry])=>{
    visible = entry.isIntersecting
    exit.hidden = !building || visible
    sync()
  },{rootMargin:'-64px 0px 0px'}).observe(hero)

  options.hidden = !canAnimate
  motion.hidden = false
  replay.hidden = !canAnimate
  measure()
  startVisible()
})()
