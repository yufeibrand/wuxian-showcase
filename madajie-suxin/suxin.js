(() => {
  'use strict'
  const one = q => document.querySelector(q)
  const many = q => Array.from(document.querySelectorAll(q))
  const motion = one('.motion')
  const reduced = window.matchMedia('(prefers-reduced-motion:reduce)')
  let enabled = true
  try { enabled = sessionStorage.getItem('wx-motion') !== 'off' } catch {}
  function setMotion() {
    const playing = enabled && !reduced.matches
    document.body.classList.toggle('running', playing)
    motion.setAttribute('aria-pressed', String(playing))
    motion.disabled = reduced.matches
    motion.querySelector('span').textContent = playing ? '动效开' : '动效关'
  }
  setMotion()
  if (reduced.addEventListener) reduced.addEventListener('change', setMotion)
  else reduced.addListener(setMotion)
  motion.addEventListener('click', () => {
    enabled = !enabled
    try { sessionStorage.setItem('wx-motion', enabled ? 'on' : 'off') } catch {}
    setMotion()
  })

  // Only deliberate horizontal gestures change flavor. Vertical scrolling stays native.
  function swipe(el, onStep, canSwipe = () => true) {
    let start = null, lastSwipe = -Infinity
    el.addEventListener('touchstart', e => {
      start = e.touches.length === 1 && canSwipe() ? e.touches[0] : null
    }, {passive:true})
    el.addEventListener('touchcancel', () => {start = null})
    el.addEventListener('touchend', e => {
      if (!start || !canSwipe()) return
      const dx = e.changedTouches[0].clientX - start.clientX
      const dy = e.changedTouches[0].clientY - start.clientY
      start = null
      if (Math.abs(dx) < Math.max(32, 1.4*Math.abs(dy))) return
      lastSwipe = performance.now()
      onStep(dx < 0 ? 1 : -1)
    }, {passive:true})
    el.addEventListener('click', e => {
      if (performance.now() - lastSwipe < 310) {e.preventDefault();e.stopPropagation()}
    },true)
  }
  const buttons = many('.choice'), prints = many('.zoomprint')
  const wrap = i => (i + buttons.length) % buttons.length
  let chosen = buttons.findIndex(b => b.getAttribute('aria-pressed') === 'true')
  function choose(index) {
    chosen = wrap(index)
    buttons.forEach((b, i) => {
      b.setAttribute('aria-pressed', String(i === chosen))
      prints[i].hidden = i !== chosen
    })
    one('.detail').style.setProperty('--tone', buttons[chosen].style.getPropertyValue('--tone'))
  }
  buttons.forEach((b,i) => b.addEventListener('click', () => choose(i)))
  swipe(one('.detail'), step => choose(chosen + step))
  one('.series').addEventListener('keydown', e => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return
    e.preventDefault()
    choose(chosen + (e.key === 'ArrowRight' ? 1 : -1))
    buttons[chosen].focus({preventScroll:true})
  })

  const plus = one('.plus'), lens = one('.macro'), track = one('.track'), slider = one('.track input')
  let zoom = false
  function showLayers() {
    zoom = !zoom
    const label = zoom ? '还原断面' : '放大断面'
    plus.querySelector('span').textContent = label
    plus.querySelector('path').setAttribute('d', zoom ? 'M9 16h14' : 'M9 16h14M16 9v14')
    for(const b of [plus, lens]){
      b.setAttribute('aria-label', label)
      b.setAttribute('aria-pressed', String(zoom))
    }
    track.hidden = !zoom
  }
  function pan(percent) {
    slider.value = String(percent)
    lens.style.setProperty('--focus', slider.value+'%')
  }
  slider.addEventListener('input', () => pan(slider.value))
  plus.addEventListener('click', showLayers)
  lens.addEventListener('click', showLayers)
  let dragging = null, moved = false
  lens.addEventListener('pointerdown', e => {
    moved = false
    if (!zoom || !e.isPrimary) return
    dragging = {start:e.clientX, focus:Number(slider.value)}
    lens.setPointerCapture(e.pointerId)
  })
  lens.addEventListener('pointermove', e => {
    if (!dragging || !e.isPrimary) return
    const diff = dragging.start - e.clientX
    if (Math.abs(diff) > 5) moved = true
    if (moved) pan(dragging.focus+diff*100/(lens.offsetWidth*1.15))
  })
  lens.addEventListener('lostpointercapture', () => {dragging = null})
  lens.addEventListener('click', e => {
    if (moved && e.detail) { e.stopImmediatePropagation(); moved=false }
  }, true)

  const viewer = one('dialog'), frame = one('.frame'), originals = many('.front')
  let current = 1
  function showOriginal(index) {
    current = wrap(index)
    frame.classList.remove('enlarged')
    originals.forEach((b,i) => {b.hidden = i !== current;b.setAttribute('aria-pressed','false')})
    one('.artlink').href = originals[current].querySelector('img').getAttribute('src')
    one('.controls b').textContent = buttons[current].textContent+'酥心糖'
    frame.scrollTop = frame.scrollLeft = 0
  }
  many('[data-open]').forEach(b => b.addEventListener('click', () => {
    showOriginal(Number(b.dataset.open))
    if (!viewer.showModal) return window.open(one('.artlink').href,'_blank','noopener')
    viewer.showModal()
    one('.close').focus({preventScroll:true})
  }))
  one('.close').addEventListener('click', () => viewer.close())
  viewer.addEventListener('click', e => {
    if (e.target !== viewer) return
    const r=viewer.getBoundingClientRect()
    if (e.clientY < r.top || e.clientY > r.bottom || e.clientX < r.left || e.clientX > r.right) viewer.close()
  })
  originals.forEach(b => b.addEventListener('click',e=>{
    const r = b.getBoundingClientRect()
    const x = e.detail ? (e.clientX-r.left)/r.width : .5
    const y = e.detail ? (e.clientY-r.top)/r.height : .5
    const more = frame.classList.toggle('enlarged')
    b.setAttribute('aria-pressed',String(more))
    frame.scrollLeft = more ? x*frame.scrollWidth - frame.clientWidth/2 : 0
    frame.scrollTop = more ? y*frame.scrollHeight - frame.clientHeight/2 : 0
  }))
  many('[data-d]').forEach(b => b.addEventListener('click', () => showOriginal(current + Number(b.dataset.d))))
  swipe(frame, d => showOriginal(current+d), () => !frame.classList.contains('enlarged'))
  viewer.addEventListener('keydown', e=>{
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault()
      showOriginal(current+(e.key === 'ArrowRight'?1:-1))
    }
  })
})()
