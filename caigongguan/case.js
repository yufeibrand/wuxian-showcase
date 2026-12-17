(() => {
  const find = s => document.querySelector(s);
  const root = document.documentElement;
  const motion = find('.motion');
  const media = matchMedia('(prefers-reduced-motion: reduce)');
  let animate = false;
  const shelf = find('.shelf');
  const leaves = Array.from(shelf.children);
  const box = find('.box');
  const slider = find('.box input');
  let chosen = 0;
  let request = 0;
  let moved = false;
  let visible = 100;
  let press = 0;

  // Match each pair of original posters to a couplet from the proposal.
  function read(i) {
    chosen = i;
    const [pair, words] = leaves[i].querySelector('figcaption').textContent.split(/。(.+)/u);
    const [first, second] = words.split('，');
    const lines = find('.lines');
    find('.number').textContent = '0' + (i + 1) + ' / 03';
    find('.pairname').textContent = pair;
    lines.replaceChildren(first + '，', document.createElement('br'), second);
    lines.classList.remove('change');
    void lines.offsetWidth;
    lines.classList.add('change');
  }
  function turn(i, smooth = animate) {
    const index = (i + leaves.length) % leaves.length;
    const distance = leaves[index].offsetLeft - leaves[0].offsetLeft;
    shelf.scrollTo({left: distance, behavior: smooth ? 'smooth' : 'auto'});
  }
  shelf.addEventListener('scroll', () => {
    const i = Math.round(shelf.scrollLeft / (shelf.scrollWidth - shelf.clientWidth) * (leaves.length - 1));
    if (i !== chosen && leaves[i]) read(i);
  }, {passive: true});
  find('.prev').onclick = () => turn(chosen - 1);
  find('.next').onclick = () => turn(chosen + 1);
  shelf.addEventListener('keydown', e => {
    const step = {ArrowRight: 1, ArrowLeft: -1, Home: -chosen, End: leaves.length - 1 - chosen}[e.key];
    if (step === undefined) return;
    e.preventDefault();
    turn(chosen + step);
  });
  const arrows = document.querySelectorAll('[data-position]');
  function position(v) {
    visible = Math.max(0, Math.min(100, v));
    box.style.setProperty('--at', visible + '%');
    const rounded = Math.round(visible);
    slider.value = rounded;
    slider.setAttribute('aria-valuetext', '方盒 ' + rounded + '%，封条款 ' + (100 - rounded) + '%');
    for (const b of arrows) b.setAttribute('aria-pressed', 100 - Number(b.dataset.position) === rounded);
  }
  function move(to, ms) {
    cancelAnimationFrame(request);
    if (!animate) return position(to);
    const begin = performance.now(), start = visible;
    function frame(t) {
      const k = Math.min(1, Math.max((t - begin) / ms, 0));
      position(start + (to - start) * (1 - Math.cos(Math.PI*k)) / 2);
      if (k < 1) request = requestAnimationFrame(frame);
    }
    request = requestAnimationFrame(frame);
  }
  function stopDemo() {
    clearTimeout(press);
    cancelAnimationFrame(request);
    moved = true;
  }
  slider.addEventListener('pointerdown', stopDemo);
  slider.oninput = () => {stopDemo(); position(Number(slider.value));};
  arrows.forEach(el => {el.onclick = () => {stopDemo(); move(100 - Number(el.dataset.position), 670);};});
  position(100);

  function setMotion(on) {
    animate = on;
    motion.setAttribute('aria-pressed', String(on));
    motion.querySelector('span').textContent = on ? '动效开' : '动效关';
    root.classList.toggle('run', on);
    if (!on) {
      clearTimeout(press);
      cancelAnimationFrame(request);
      if (!moved) position(100);
    }
  }
  setMotion(!media.matches);
  motion.onclick = () => setMotion(!animate);
  media.addEventListener('change', () => setMotion(!media.matches));
  if ('IntersectionObserver' in window) {
    const enter = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const el = entry.target;
        enter.unobserve(el);
        if (!animate) continue;
        if (el !== box) {el.classList.add('arrive'); continue;}
        if (!moved) press = setTimeout(() => {
          move(28, 920);
          press = setTimeout(() => move(100, 1080), 1470);
        }, 330);
      }
    }, {threshold:.28});
    document.querySelectorAll('.seal,.forest,.shelf,.weave,.box,.deer').forEach(el => enter.observe(el));
  }
})();
