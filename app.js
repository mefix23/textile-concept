/* TEXTILE CONCEPT — dependency-free page logic; bundled GSAP / Lenis enhance motion. */
(() => {
  'use strict';
  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => [...root.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(pointer: fine)').matches;
  const gs = window.gsap;
  const st = window.ScrollTrigger;
  let lenis;
  if (gs && st) gs.registerPlugin(st);
  if (!reduce && window.Lenis && gs) {
    lenis = new Lenis({ duration: 1.15, smoothWheel: true, syncTouch: false, prevent: node => !!node.closest?.('dialog,.collection-rail') });
    lenis.on('scroll', () => st?.update());
    gs.ticker.add(time => lenis.raf(time * 1000));
    gs.ticker.lagSmoothing(0);
  }
  if (gs && !reduce) {
    gs.from('.hero-line', { yPercent: 45, opacity: 0, duration: 1.25, stagger: .11, delay: 1.25, ease: 'power3.out' });
    $$('.reveal').forEach(el => gs.from(el, { y: 48, opacity: 0, duration: 1.15, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 91%', once: true } }));
    if (st) gs.to('.scroll-progress', { scaleX: 1, ease: 'none', scrollTrigger: { trigger: document.body, start: 'top top', end: 'bottom bottom', scrub: .25 } });
  }
  // Links, a full-screen small-screen menu and focus restoration.
  const menuToggle = $('.menu-toggle'), menu = $('.mobile-menu');
  function closeMenu() {
    menuToggle.setAttribute('aria-expanded', 'false'); menuToggle.setAttribute('aria-label', 'Открыть меню');
    menu.classList.remove('open'); menu.inert = true; $('.header').classList.remove('menu-open');
    document.body.classList.remove('modal-open'); lenis?.start();
  }
  menuToggle.addEventListener('click', () => {
    if (menuToggle.getAttribute('aria-expanded') === 'true') return closeMenu();
    menuToggle.setAttribute('aria-expanded', 'true'); menuToggle.setAttribute('aria-label', 'Закрыть меню');
    menu.classList.add('open'); menu.inert = false; $('.header').classList.add('menu-open');
    document.body.classList.add('modal-open'); lenis?.stop();
  });
  document.addEventListener('keydown', e => {
    if (!menu.classList.contains('open')) return;
    if (e.key === 'Escape') { closeMenu(); menuToggle.focus(); }
    if (e.key === 'Tab') {
      const links = $$('a', menu), first = menuToggle, last = links.at(-1);
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const target = $(a.getAttribute('href')); if (!target) return;
    e.preventDefault(); closeMenu();
    $$('dialog[open]').forEach(d => d.close());
    if (lenis) lenis.scrollTo(target, { duration: 1.45 });
    else target.scrollIntoView({ behavior: reduce ? 'instant' : 'smooth' });
    target.setAttribute('tabindex', '-1'); target.focus({ preventScroll: true });
    history.replaceState(null, '', a.getAttribute('href'));
  }));
  matchMedia('(min-width:768px)').addEventListener('change', e => { if (e.matches) closeMenu(); });

  // Asymmetric horizontal collection index.
  const rail = $('.collection-rail');
  function updateRail() {
    const max = rail.scrollWidth - rail.clientWidth;
    const ratio = rail.clientWidth / rail.scrollWidth;
    const line = $('.rail-progress span');
    line.style.width = `${ratio * 100}%`;
    line.style.transform = `translateX(${max ? rail.scrollLeft / max * (1 - ratio) / ratio * 100 : 0}%)`;
  }
  $$('[data-rail]').forEach(b => b.addEventListener('click', () => rail.scrollBy({ left: Number(b.dataset.rail) * rail.clientWidth * .72, behavior: reduce ? 'instant' : 'smooth' })));
  rail.addEventListener('scroll', updateRail, { passive: true });
  new ResizeObserver(updateRail).observe(rail);

  // Shared modal behavior. Native dialogs provide focus containment and Escape.
  const collectionDialog = $('#collection-dialog'), contactDialog = $('#contact-dialog');
  function openDialog(dialog) {
    $$('dialog[open]').forEach(d => d.close());
    dialog.showModal(); document.body.classList.add('modal-open'); lenis?.stop();
  }
  $$('dialog').forEach(d => {
    d.setAttribute('data-lenis-prevent', '');
    $('.dialog-close', d).addEventListener('click', () => d.close());
    d.addEventListener('click', e => {
      const r = d.getBoundingClientRect();
      if (e.target === d && (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)) d.close();
    });
    d.addEventListener('close', () => { if (!$('dialog[open]')) { document.body.classList.remove('modal-open'); lenis?.start(); } });
  });
  const collections = [
    ['Постельное бельё', 'bed', 'Ткань, к которой хочется возвращаться. Спокойные оттенки и естественные складки создают пространство для отдыха.', 'BED LINEN'],
    ['Полотенца', 'towels', 'Мягкий объём и выразительная фактура. Небольшой ежедневный ритуал, в котором важны ощущения.', 'BATH RITUALS'],
    ['Халаты', 'robe', 'Продолжение неспешного утра. Свободная форма, натуральная палитра и внимание к тактильным деталям.', 'SLOW MORNINGS'],
    ['Пледы', 'hero', 'Дополнительный слой тепла и настроения. Оливковые и природные оттенки, которые связывают детали интерьера.', 'SOFT LAYERS'],
    ['Скатерти', 'dining', 'Основа красивой встречи. Живая поверхность льна, спокойные сочетания и особая атмосфера за столом.', 'AT THE TABLE'],
    ['Покрывала', 'bed', 'Завершающий штрих пространства. Объём, складки и цвет превращают привычную поверхность в композицию.', 'FINISHING TOUCH'],
    ['Гостиничный текстиль', 'hotel', 'Единое ощущение пространства — от постельного белья до мягких деталей ванной комнаты.', 'HOSPITALITY']
  ];
  collectionDialog.setAttribute('aria-labelledby', 'collection-dialog-title');
  $$('[data-collection]').forEach(b => b.addEventListener('click', () => {
    const i = Number(b.dataset.collection), c = collections[i];
    $('#collection-dialog-image').src = `assets/${c[1]}.webp`; $('#collection-dialog-image').alt = c[0];
    $('#collection-dialog-title').textContent = c[0]; $('#collection-dialog-description').textContent = c[2];
    $('#collection-dialog-index').textContent = `0${i + 1} / ${c[3]}`;
    openDialog(collectionDialog);
  }));
  $$('.open-contact').forEach(b => b.addEventListener('click', () => openDialog(contactDialog)));
  contactDialog.setAttribute('aria-label', 'Бриф для сотрудничества');
  $('#brief-form').addEventListener('submit', e => {
    e.preventDefault();
    const body = `TEXTILE CONCEPT — Бриф проекта\n\nНаправление: ${$('#project-type').value}\n\nИдея:\n${$('#project-idea').value.trim() || 'Добавьте описание вашего проекта.'}\n\nМатериалы: \nОттенки: \nИзделия: \nОбъём: \nСроки: \n\nСохранено локально. Данные не отправлялись.`;
    const url = URL.createObjectURL(new Blob(['\ufeff', body], { type: 'text/plain;charset=utf-8' }));
    const link = document.createElement('a'); link.href = url; link.download = 'textile-project-brief.txt'; link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    $('#brief-status').textContent = 'Бриф сохранён. Его можно дополнить и передать вашей команде.';
  });

  // Tactile microscope. Background size/position respect cover cropping at any ratio.
  const materials = {
    cotton: { name: 'Хлопок', description: 'Мягкость тонкой нити.\nСпокойный ритм плотного переплетения.', number: '01', color: '#33382b', alt: 'Макрофотография мягкой хлопковой ткани' },
    linen: { name: 'Лён', description: 'Живая неровность нити.\nКрасота естественного переплетения.', number: '02', color: '#33382b', alt: 'Макрофотография натурального льняного переплетения' },
    satin: { name: 'Сатин', description: 'Текучий свет на поверхности.\nДеликатность каждого движения.', number: '03', color: '#423a2b', alt: 'Макрофотография гладкого сатина с мягким блеском' },
    terry: { name: 'Махра', description: 'Объём, сотканный из петель.\nМягкая архитектура прикосновения.', number: '04', color: '#f0eadf', alt: 'Макрофотография оливковой махровой ткани' }
  };
  const texture = $('.texture'), photo = $('#texture-photo'), lens = $('.texture-lens');
  let material = 'linen', textureTimer, lensPoint = null;
  function setMaterial(key) {
    material = key; const m = materials[key];
    clearTimeout(textureTimer);
    $$('[data-material]').forEach(b => { const selected = b.dataset.material === key; b.setAttribute('aria-selected', selected); b.tabIndex = selected ? 0 : -1; });
    photo.style.opacity = '.25';
    textureTimer = setTimeout(() => {
      photo.src = `assets/${key}.webp`; photo.alt = m.alt;
      lens.style.backgroundImage = `url('assets/${key}.webp')`;
      $('#material-name').textContent = m.name;
      $('#material-description').innerText = m.description;
      $('.texture-counter').textContent = `${m.number} — 04`;
      texture.style.color = m.color;
      $('.texture-shade').style.opacity = key === 'terry' ? '0' : '1';
      photo.style.opacity = '1';
      if (lensPoint) magnify(lensPoint.x, lensPoint.y);
    }, reduce ? 0 : 180);
  }
  $$('[data-material]').forEach(b => b.addEventListener('click', () => setMaterial(b.dataset.material)));
  function magnify(x, y) {
    const r = texture.getBoundingClientRect(), size = lens.offsetWidth, z = 2.4;
    const cover = Math.max(r.width / photo.naturalWidth, r.height / photo.naturalHeight);
    const iw = photo.naturalWidth * cover, ih = photo.naturalHeight * cover;
    const cx = (r.width - iw) / 2, cy = (r.height - ih) / 2;
    lens.style.transform = `translate(${x - size / 2}px,${y - size / 2}px)`;
    lens.style.backgroundSize = `${iw * z}px ${ih * z}px`;
    lens.style.backgroundPosition = `${size / 2 - (x - cx) * z}px ${size / 2 - (y - cy) * z}px`;
    lens.style.opacity = '1';
  }
  texture.addEventListener('pointermove', e => {
    if (e.target.closest('button')) { lens.style.opacity = '0'; return; }
    const r = texture.getBoundingClientRect(); lensPoint = { x: e.clientX - r.left, y: e.clientY - r.top };
    magnify(lensPoint.x, lensPoint.y);
  });
  texture.addEventListener('pointerdown', e => {
    if (e.target.closest('button')) return;
    const r = texture.getBoundingClientRect(); lensPoint = { x: e.clientX - r.left, y: e.clientY - r.top };
    magnify(lensPoint.x, lensPoint.y);
  });
  texture.addEventListener('pointerleave', () => { lens.style.opacity = '0'; lensPoint = null; });
  photo.addEventListener('load', () => { if (lensPoint) magnify(lensPoint.x, lensPoint.y); });

  // Product color study: the original transparent textile photo keeps real folds and light.
  const colors = [
    ['Оливковый', 'Olive.', '#d9dccb', '#424a32', 'sepia(1) saturate(.55) hue-rotate(22deg) brightness(.66)'],
    ['Молочный', 'Milk.', '#ece7de', '#655f50', 'saturate(.35) brightness(1.02)'],
    ['Песочный', 'Sand.', '#dfd0bc', '#67553f', 'sepia(.7) saturate(.8) brightness(.83)'],
    ['Графитовый', 'Graphite.', '#5e625a', '#ecebe1', 'grayscale(1) brightness(.38)'],
    ['Терракотовый', 'Clay.', '#dbc2b1', '#76523e', 'sepia(.75) saturate(1.65) hue-rotate(330deg) brightness(.76)']
  ];
  $$('[data-color]').forEach(b => b.addEventListener('click', () => {
    const i = Number(b.dataset.color), c = colors[i];
    $('.color').style.background = c[2]; $('.color').style.setProperty('--color-ink', c[3]);
    $('.color-giant').textContent = c[1]; $('#color-name').textContent = c[0]; $('.color-number').textContent = `0${i + 1}`;
    $('#color-pillow').style.filter = c[4]; $('#color-pillow').alt = `Декоративная подушка, оттенок: ${c[0].toLowerCase()}`;
    $$('[data-color]').forEach(x => x.setAttribute('aria-pressed', x === b));
    if (gs && !reduce) gs.fromTo('.pillow-wrap', { rotation: -2, y: 8 }, { rotation: 0, y: 0, duration: 1.2, ease: 'power3.out', overwrite: true });
  }));

  // Cinematic interior scenes, with direct controls as well as a desktop scroll sequence.
  const sceneImages = $$('.scene-images img');
  const products = ['Постельное бельё и плед', 'Гостиничный текстиль', 'Полотенца и халаты', 'Скатерть и салфетки'];
  const hotspotPositions = [[65,63],[53,63],[26,68],[53,67]];
  let currentScene = 0;
  function setScene(index) {
    currentScene = index;
    sceneImages.forEach((im, i) => im.classList.toggle('active', i === index));
    $$('[data-scene]').forEach((b, i) => { b.setAttribute('aria-selected', i === index); b.tabIndex = i === index ? 0 : -1; });
    $('.scene-counter').textContent = `0${index + 1} / 04`;
    $('.hotspot-note b').textContent = products[index];
    const [left, top] = hotspotPositions[index];
    $('.hotspot').style.left = `${left}%`; $('.hotspot').style.top = `${top}%`;
    $('.hotspot-note').hidden = true; $('.hotspot').setAttribute('aria-expanded', 'false');
  }
  $$('[data-scene]').forEach(b => b.addEventListener('click', () => setScene(Number(b.dataset.scene))));
  $('.hotspot').addEventListener('click', () => {
    const note = $('.hotspot-note'); note.hidden = !note.hidden;
    $('.hotspot').setAttribute('aria-expanded', !note.hidden);
  });
  if (st && !reduce) {
    st.matchMedia({ '(min-width: 1000px)': () => {
      const sceneST = st.create({ trigger: '.spaces', pin: '.spaces-scene', start: 'top top', end: '+=200%', onUpdate: self => { const i = Math.min(3, Math.floor(self.progress * 4)); if (i !== currentScene) setScene(i); } });
      return () => sceneST.kill();
    } });
  }
  // Accessible arrow-key tab navigation.
  $$('.material-tabs,.scene-tabs').forEach(group => {
    const buttons = $$('[role=tab]', group); buttons.forEach(b => b.tabIndex = b.getAttribute('aria-selected') === 'true' ? 0 : -1);
    group.addEventListener('keydown', e => {
      const i = buttons.indexOf(document.activeElement); if (i < 0) return;
      let n;
      if (e.key === 'ArrowRight') n = (i + 1) % buttons.length;
      else if (e.key === 'ArrowLeft') n = (i - 1 + buttons.length) % buttons.length;
      else if (e.key === 'Home') n = 0;
      else if (e.key === 'End') n = buttons.length - 1;
      else return;
      e.preventDefault(); buttons[n].focus(); buttons[n].click();
    });
  });

  // A thread's journey: fixed image plate, sequential chapters.
  const processImages = $$('.process-images img'), captions = ['СЫРЬЁ','ВОЛОКНА','ПЕРЕПЛЕТЕНИЕ','ОКРАШИВАНИЕ','ПОШИВ','ГОТОВОЕ ИЗДЕЛИЕ'];
  function setProcess(i) {
    processImages.forEach((im, n) => im.classList.toggle('active', n === i));
    $$('.process-step').forEach((el, n) => el.classList.toggle('active', n === i));
    $('#process-caption').textContent = `N° 0${i + 1} — ${captions[i]}`;
  }
  if (st) $$('.process-step').forEach((el, i) => st.create({ trigger: el, start: 'top 66%', end: 'bottom 66%', onEnter: () => setProcess(i), onEnterBack: () => setProcess(i) }));
  else {
    const observer = new IntersectionObserver(entries => entries.forEach(e => { if (e.isIntersecting) setProcess(Number(e.target.dataset.step)); }), { rootMargin: '-40% 0px -30% 0px' });
    $$('.process-step').forEach(el => observer.observe(el));
  }

  const business = [
    ['hotel', 'HOSPITALITY', 'Тактильные детали, которые создают атмосферу гостеприимства.'],
    ['towels', 'RETAIL', 'Фактуры и оттенки для выразительного ассортимента вашего магазина.'],
    ['dining', 'DINING', 'Текстиль как часть сервировки и характера вашего заведения.'],
    ['weaving', 'PARTNERSHIPS', 'Коллекции, вокруг которых можно выстроить долгосрочное партнёрство.'],
    ['bed', 'E-COMMERCE', 'Продукт, чья фактура и настроение читаются даже через экран.'],
    ['sewing', 'YOUR SIGNATURE', 'Цвет, деталь и индивидуальный акцент — продолжение вашего бренда.']
  ];
  let businessCurrent = -1;
  function showBusiness(i) {
    if (i === businessCurrent) return; businessCurrent = i;
    const c = business[i], im = $('#business-image'); im.src = `assets/${c[0]}.webp`; im.alt = `Направление: ${$$('[data-business]')[i].innerText.replace(/\d|↗/g, '').trim()}`;
    if (gs && !reduce) gs.fromTo(im, { opacity: .35, scale: 1.035 }, { opacity: 1, scale: 1, duration: .85, ease: 'power3.out', overwrite: true });
    $('.business-description').textContent = c[2]; $('.business-image-label').textContent = `0${i + 1} — ${c[1]}`;
    $$('[data-business]').forEach((b, n) => { b.classList.toggle('active', n === i); b.setAttribute('aria-pressed', n === i); });
    $('#project-type').selectedIndex = i;
  }
  $$('[data-business]').forEach((b, i) => { b.addEventListener('pointerenter', () => { if (fine) showBusiness(i); }); b.addEventListener('focus', () => showBusiness(i)); b.addEventListener('click', () => showBusiness(i)); });
  showBusiness(0);

  // Gentle magnetic motion, reserved for the two primary circular actions.
  if (fine && gs && !reduce) {
    $$('.magnetic').forEach(b => {
      b.addEventListener('pointermove', e => { const r = b.getBoundingClientRect(); gs.to(b, { x: (e.clientX - r.left - r.width / 2) * .17, y: (e.clientY - r.top - r.height / 2) * .17, duration: .8, ease: 'power3.out' }); });
      b.addEventListener('pointerleave', () => gs.to(b, { x: 0, y: 0, duration: 1, ease: 'elastic.out(1,.5)' }));
    });
    const cursor = $('.cursor-label');
    const xTo = gs.quickTo(cursor, 'x', { duration: .35, ease: 'power3.out' }), yTo = gs.quickTo(cursor, 'y', { duration: .35, ease: 'power3.out' });
    document.addEventListener('pointermove', e => { xTo(e.clientX - 48); yTo(e.clientY - 48); });
    $$('[data-cursor]').forEach(el => {
      el.addEventListener('pointerenter', () => gs.to(cursor, { opacity: 1, scale: 1, duration: .35 }));
      el.addEventListener('pointerleave', () => gs.to(cursor, { opacity: 0, scale: .7, duration: .3 }));
    });
  }

  // Subtle material displacement: a local embedded image permits file:// WebGL textures.
  function initFabric() {
    if (reduce) return;
    const canvas = $('#fabric-canvas');
    const gl = canvas.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'low-power' });
    if (!gl) return;
    try {
      function shader(type, source) {
        const s = gl.createShader(type); gl.shaderSource(s, source); gl.compileShader(s);
        if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw Error('Fabric shader unavailable');
        return s;
      }
      const vertex = shader(gl.VERTEX_SHADER, 'attribute vec2 a; varying vec2 uv; void main(){uv=a*.5+.5;gl_Position=vec4(a,0.,1.);}');
      const fragment = shader(gl.FRAGMENT_SHADER, `precision mediump float;
        varying vec2 uv; uniform sampler2D tex; uniform float time; uniform vec2 mouse; uniform vec2 cover;
        void main(){
          vec2 p=uv;
          float d=distance(p,mouse);
          float touch=exp(-d*5.0);
          p.x+=sin(p.y*9.0+time*.42)*.0035+sin(d*19.0-time*1.1)*touch*.004;
          p.y+=sin(p.x*7.0+time*.31)*.004+cos(d*15.0-time)*touch*.0025;
          vec2 st=(p-.5)*cover+.5;
          gl_FragColor=texture2D(tex,vec2(st.x,1.0-st.y));
        }`);
      const program = gl.createProgram(); gl.attachShader(program, vertex); gl.attachShader(program, fragment); gl.linkProgram(program);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw Error('Fabric program unavailable');
      gl.useProgram(program);
      const buffer = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buffer); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1]), gl.STATIC_DRAW);
      const a = gl.getAttribLocation(program, 'a'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
      const textureGL = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, textureGL);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      const t = gl.getUniformLocation(program, 'time'), m = gl.getUniformLocation(program, 'mouse'), c = gl.getUniformLocation(program, 'cover');
      const im = new Image(); let ready = false, inView = true, frame, last = 0, mx = .55, my = .45, targetX = mx, targetY = my;
      function resize() {
        const r = canvas.getBoundingClientRect(), dpr = Math.min(devicePixelRatio, fine ? 1.5 : 1);
        canvas.width = Math.round(r.width * dpr); canvas.height = Math.round(r.height * dpr); gl.viewport(0, 0, canvas.width, canvas.height);
        if (im.width) { const ar = r.width / r.height, ir = im.width / im.height; gl.uniform2f(c, Math.min(1, ar / ir), Math.min(1, ir / ar)); }
      }
      function tick(now) {
        frame = requestAnimationFrame(tick);
        if (!ready || !inView || document.hidden || now - last < 32) return;
        last = now; mx += (targetX - mx) * .05; my += (targetY - my) * .05;
        gl.uniform1f(t, now / 1000); gl.uniform2f(m, mx, my); gl.drawArrays(gl.TRIANGLES, 0, 6);
      }
      im.onload = () => {
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im); ready = true; resize();
        canvas.classList.add('ready'); frame = requestAnimationFrame(tick);
      };
      im.src = window.TEXTILE_HERO || '';
      new ResizeObserver(resize).observe(canvas);
      new IntersectionObserver(entries => { inView = entries[0].isIntersecting; }).observe($('.hero'));
      $('.hero').addEventListener('pointermove', e => { const r = canvas.getBoundingClientRect(); targetX = (e.clientX - r.left) / r.width; targetY = 1 - (e.clientY - r.top) / r.height; });
      canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); cancelAnimationFrame(frame); canvas.classList.remove('ready'); });
    } catch { canvas.classList.remove('ready'); }
  }
  initFabric();
  document.fonts.ready.then(() => st?.refresh());
  window.addEventListener('load', () => { updateRail(); st?.refresh(); });
})();
