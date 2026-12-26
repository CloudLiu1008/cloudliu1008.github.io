// The hero coordinates terrain timing, visibility and motion preferences.
function createTerrain(canvas) {
  const ctx = canvas && canvas.getContext && canvas.getContext('2d')
  if (!ctx) return () => {}

  let width, height, scale, columns, rows, field, x, wave, horizon, shade, sky
  const bell = x => Math.exp(-x*x)

  // Sample the fixed relief once. Moving the viewing plane leaves the ridges intact.
  function resize(w, h, ratio) {
    width = w
    height = h
    scale = ratio
    canvas.width = Math.round(w*ratio)
    canvas.height = Math.round(h*ratio)
    ctx.setTransform(canvas.width/w, 0, 0, canvas.height/h, 0, 0)
    columns = Math.min(184, Math.ceil(w/6))
    rows = Math.min(90, Math.ceil(h/6))
    x = new Float32Array(columns+1)
    wave = new Float32Array(columns+1)
    horizon = new Float32Array(columns+1)
    field = []
    for (let j=0; j<=rows; j++) {
      const v = j/rows
      const ridge = new Float32Array(columns+1)
      const peak = .50*bell((v-.42)*4.6)
      const west = .23*bell((v-.28)*6)
      const east = .38*bell((v-.55)*5.6)
      const foot = .18*bell((v-.73)*5.3)
      for (let i=0; i<=columns; i++) {
        const u = i/columns
        const x = u + .17*(v-.42)
        const rise = peak*bell((x-.65)*7.5) + west*bell((x-.40)*8)
          + east*bell((x-.90)*8.8) + foot*bell((x-.48)*6.8)
        const grain = .021*Math.sin(x*27+v*8) + .013*Math.sin(x*47-v*13)
          + .006*Math.sin(x*79+v*9)
        ridge[i] = h*(.456+.525*v - rise + grain*(.55+rise)
          + .028*Math.sin(v*11+u*8))
      }
      field.push(ridge)
    }

    sky = ctx.createRadialGradient(.64*w, .32*h, 0, .64*w, .32*h, .46*w)
    sky.addColorStop(0, '#183331')
    sky.addColorStop(1, '#0a1012')
    shade = ctx.createLinearGradient(0, 0, w, 0)
    shade.addColorStop(0, '#345455')
    shade.addColorStop(.42, '#57918b')
    shade.addColorStop(.56, '#9dcf94')
    shade.addColorStop(.65, '#d4fa8a')
    shade.addColorStop(.74, '#98cb95')
    shade.addColorStop(.88, '#569893')
    shade.addColorStop(1, '#24413f')
  }

  return function draw(seconds=0, pointerX=.5, pointerY=.5) {
    const w = canvas.clientWidth, h = canvas.clientHeight
    if (!w || !h) return
    const ratio = Math.min(window.devicePixelRatio || 1, 1.6)
    if (w!==width || h!==height || ratio!==scale) resize(w, h, ratio)

    ctx.fillStyle = sky
    ctx.fillRect(0, 0, w, h)
    ctx.fillStyle = '#84bdb839'
    ctx.beginPath()
    for (let x=36; x<w; x+=64) {
      for (let y=24; y<h; y+=64) {
        ctx.rect(x, y, 1, 1)
        if ((x-36)%256===0 && (y-24)%192===0) {
          ctx.rect(x-3, y, 7, 1)
          ctx.rect(x, y-3, 1, 7)
        }
      }
    }
    ctx.fill()

    const dx = w*(.007*Math.sin(seconds*.34) - .032*(pointerX-.5))
    const dy = h*.038*(pointerY-.5)
    for (let i=0; i<=columns; i++) {
      const u = i/columns
      x[i] = w*u + dx*Math.min(1, u*8, (1-u)*8)
      wave[i] = dy + h*.012*Math.sin(17*u + seconds*.46)
    }
    // Scan near to far, culling occluded points instead of overpainting large polygons.
    horizon.fill(Infinity)
    ctx.fillStyle = ctx.strokeStyle = shade
    ctx.lineWidth = .85
    for (let j=rows; j>=0; j--) {
      const v = j/rows, ridge = field[j]
      const drift = h*.011*Math.sin(v*12+seconds*.33)
      const major = j%5===0
      let connected = false
      ctx.beginPath()
      for (let i=0; i<=columns; i++) {
        const y = ridge[i]+wave[i]+drift
        if (y>=horizon[i]) {
          connected = false
          continue
        }
        if (connected) ctx.lineTo(x[i], y)
        else ctx.moveTo(x[i], y)
        connected = true
      }
      ctx.globalAlpha = major ? .46 : .16
      ctx.stroke()

      // Batch each visible scan line into one dot path, thinning compressed slopes.
      const size = major ? 1.85 : 1.5
      ctx.beginPath()
      for (let i=0; i<=columns; i++) {
        const y = ridge[i]+wave[i]+drift
        if (horizon[i]-y < 1.8) continue
        horizon[i] = y
        ctx.rect(x[i]-size/2, y-size/2, size, size)
      }
      ctx.globalAlpha = .87-.46*v
      ctx.fill()
    }
    ctx.globalAlpha = 1
  }
}
