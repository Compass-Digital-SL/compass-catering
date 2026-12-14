// Long Linen: a Compass Digital portfolio concept. Not a real caterer.
// Contacts are Compass Digital's own (see landing-registry). Nothing is booked or paid on this page.
const CONFIG = {
  brand: 'Long Linen',
  whatsapp: '94763651998',
  whatsappLabel: '+94 76 365 1998',
  email: 'info@compassdigital.space',
  phone: '+94 76 365 1998',
  address: 'Colombo, Sri Lanka',
};

const PHOTO = (id, w) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=70`;
const COURSE_PHOTOS = {
  cloth: '1713967529315-57412b088b32',
  settings: '1519167758481-83f550bb49b3',
  starters: '1763376385238-ba0211a17505',
  mains: '1555244162-803834f70033',
  dessert: '1774660811169-1174148a4880',
  lights: '1767441358087-e789114a61c8',
};
const COURSE_IDS = ['cloth', 'settings', 'starters', 'mains', 'dessert', 'lights'];
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (v) => { v = clamp(v); return v * v * (3 - 2 * v); };
const easeOut = (v) => 1 - Math.pow(1 - clamp(v), 3);
const lerp = (a, b, t) => a + (b - a) * t;

/* ---------- Menu header: course list, active rule, phone toggle ---------- */
function setupMenu() {
  const toggle = document.querySelector('.menuhead__toggle');
  const list = document.getElementById('course-list');
  const now = document.querySelector('.menuhead__now');
  const rule = document.querySelector('.menuhead__rule');
  const links = [...list.querySelectorAll('a[data-course]')];
  const close = () => { list.classList.remove('is-open'); toggle.setAttribute('aria-expanded', 'false'); };
  toggle.addEventListener('click', () => {
    const open = !list.classList.contains('is-open');
    list.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    if (open) links[0].focus();
  });
  links.forEach((a) => a.addEventListener('click', close));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && list.classList.contains('is-open')) { close(); toggle.focus(); } });
  document.addEventListener('click', (e) => { if (!e.target.closest('.menuhead__nav')) close(); });

  const sections = links.map((a) => document.getElementById(a.dataset.course)).filter(Boolean);
  let current = null;
  const mark = (id) => {
    if (id === current) return;
    current = id;
    links.forEach((a) => { if (a.dataset.course !== id) a.removeAttribute('aria-current'); else a.setAttribute('aria-current', 'true'); });
    const link = links.find((a) => a.dataset.course === id);
    now.textContent = link ? link.textContent : 'The menu';
    if (link && !link.closest('.menuhead__plan')) {
      const lr = link.getBoundingClientRect(); const nr = rule.parentElement.getBoundingClientRect();
      rule.style.width = `${lr.width - 16}px`;
      rule.style.transform = `translateX(${lr.left - nr.left + 8}px)`;
      rule.classList.add('is-on');
    } else rule.classList.remove('is-on');
  };
  const onScroll = () => {
    const y = innerHeight * 0.45;
    let id = null;
    for (const s of sections) { const r = s.getBoundingClientRect(); if (r.top <= y && r.bottom > y) id = s.id; }
    mark(id);
  };
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', () => { current = null; onScroll(); });
  onScroll();
}

/* ---------- Gallery: runner drag and viewer ---------- */
function setupGallery() {
  const track = document.querySelector('.runner__track');
  const viewer = document.getElementById('viewer');
  if (!track || !viewer) return;
  let down = null; let moved = 0;
  track.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse') return; down = { x: e.clientX, s: track.scrollLeft }; moved = 0; });
  addEventListener('pointermove', (e) => {
    if (!down) return;
    const dx = e.clientX - down.x; moved = Math.max(moved, Math.abs(dx));
    if (moved > 4) { track.classList.add('is-drag'); track.scrollLeft = down.s - dx; }
  });
  addEventListener('pointerup', () => { down = null; setTimeout(() => track.classList.remove('is-drag'), 0); });
  const img = viewer.querySelector('img'); const cap = viewer.querySelector('.viewer__cap');
  track.querySelectorAll('.runner__btn').forEach((b) => b.addEventListener('click', (e) => {
    if (moved > 6) { e.preventDefault(); moved = 0; return; }
    img.src = b.dataset.full; img.alt = b.querySelector('img').alt; cap.textContent = b.dataset.cap;
    viewer.showModal();
  }));
  viewer.querySelector('.viewer__close').addEventListener('click', () => viewer.close());
  viewer.addEventListener('click', (e) => { if (e.target === viewer) viewer.close(); });
}

/* ---------- Planner: guest slider stretches the table, place card fills in ---------- */
const SEATS_PER_TABLE = 40;
function setupPlanner() {
  const form = document.getElementById('planner');
  if (!form) return;
  const guests = form.elements.guests;
  const out = document.getElementById('guests-out');
  const room = document.getElementById('plan-room');
  const count = document.getElementById('plan-count');
  const card = document.getElementById('placecard');
  const pcTitle = document.getElementById('pc-title');
  const pcLine = document.getElementById('pc-line');
  const pcFood = document.getElementById('pc-food');
  const status = document.getElementById('plan-status');
  const food = form.elements.food;
  const dateIn = form.elements.date;
  const fmt = new Intl.DateTimeFormat('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
  const today = new Date(); today.setMinutes(today.getMinutes() - today.getTimezoneOffset());
  dateIn.min = today.toISOString().slice(0, 10);

  let lastSeats = [];
  const drawTables = (n) => {
    const tables = Math.ceil(n / SEATS_PER_TABLE);
    const per = []; let left = n;
    for (let i = 0; i < tables; i++) { const s = Math.ceil(left / (tables - i)); per.push(s); left -= s; }
    room.style.transform = `rotateX(54deg) rotateZ(-14deg) scale(${tables > 5 ? 0.5 : tables > 3 ? 0.62 : tables > 1 ? 0.85 : 1})`;
    const maxW = Math.min(room.parentElement.clientWidth * 0.82, 520);
    room.replaceChildren(...per.map((s, ti) => {
      const t = document.createElement('div'); t.className = 'plan__table';
      const side = Math.ceil(s / 2);
      t.style.width = `${Math.max(70, (side / (SEATS_PER_TABLE / 2)) * maxW)}px`;
      for (let k = 0; k < s; k++) {
        const seat = document.createElement('span');
        const onA = k % 2 === 0; const idx = Math.floor(k / 2); const count = onA ? side : s - side;
        seat.className = `plan__seat plan__seat--${onA ? 'a' : 'b'}`;
        seat.style.setProperty('--x', ((idx + 0.5) / Math.max(1, count)) * 100);
        if (!lastSeats[ti] || k >= lastSeats[ti]) seat.classList.add('is-new');
        t.append(seat);
      }
      return t;
    }));
    lastSeats = per;
    count.textContent = `${n} guests · ${tables} long table${tables > 1 ? 's' : ''}`;
  };

  const val = (name) => (form.elements[name] && form.elements[name].value) || '';
  const summary = () => {
    const n = Number(guests.value);
    const d = dateIn.value ? fmt.format(new Date(`${dateIn.value}T12:00:00`)) : 'Date to choose';
    return { n, d, event: val('event'), style: val('style'), meal: val('meal'), food: food.value.trim(), venue: val('venue').trim(), name: val('name').trim(), phone: val('phone').trim() };
  };
  const paint = () => {
    const s = summary();
    out.value = String(s.n); out.textContent = String(s.n);
    pcTitle.textContent = `A table for ${s.n}`;
    pcLine.textContent = [s.event, s.style, s.meal, s.d, s.venue].filter(Boolean).join(' · ');
    pcFood.textContent = s.food || 'Food to talk about';
    card.classList.add('is-bump'); clearTimeout(paint.t); paint.t = setTimeout(() => card.classList.remove('is-bump'), 380);
  };
  guests.addEventListener('input', () => { drawTables(Number(guests.value)); paint(); });
  form.addEventListener('input', paint); form.addEventListener('change', paint);
  form.querySelectorAll('.word').forEach((b) => b.addEventListener('click', () => {
    const w = b.dataset.word; const cur = food.value.trim();
    if (cur.toLowerCase().includes(w.toLowerCase())) return;
    food.value = cur ? `${cur.replace(/[,.\s]+$/, '')}, ${w}` : w.charAt(0).toUpperCase() + w.slice(1);
    paint();
  }));

  const required = [['name', 'name-err'], ['phone', 'phone-err'], ['date', 'date-err']];
  const check = () => {
    let first = null;
    for (const [n, e] of required) {
      const el = form.elements[n]; let ok = el.value.trim() !== '';
      if (n === 'phone') ok = /^[+\d][\d\s-]{6,}$/.test(el.value.trim());
      el.setAttribute('aria-invalid', ok ? 'false' : 'true');
      document.getElementById(e).hidden = ok;
      if (!ok && !first) first = el;
    }
    if (first) first.focus();
    return !first;
  };
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!check()) { status.textContent = 'A few details are missing above.'; return; }
    const s = summary();
    const lines = [
      `Event catering request for ${CONFIG.brand} (Compass Digital concept page)`,
      `Guests: ${s.n}`, `Event: ${s.event}`, `Service: ${s.style}`, `Meal: ${s.meal}`, `Date: ${s.d}`,
      s.venue && `Venue or area: ${s.venue}`, s.food && `Food: ${s.food}`,
      `Name: ${s.name}`, `Phone: ${s.phone}`, 'This is a request, not a booking.',
    ].filter(Boolean);
    const text = lines.join('\n');
    const via = e.submitter && e.submitter.dataset.via;
    const href = via === 'email'
      ? `mailto:${CONFIG.email}?subject=${encodeURIComponent(`Catering request: ${s.event}, ${s.n} guests`)}&body=${encodeURIComponent(text)}`
      : `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(text)}`;
    status.textContent = via === 'email' ? 'Opening your email app with the request written in…' : 'Opening WhatsApp with the request written in…';
    if (via === 'email') location.href = href; else window.open(href, '_blank', 'noopener');
  });
  drawTables(Number(guests.value)); paint();
  addEventListener('resize', () => drawTables(Number(guests.value)));
}

/* ---------- Hero entrance ---------- */
function heroIn() {
  if (reduceMotion || !window.gsap) return;
  window.gsap.from('.hero__inner > *', { y: 22, opacity: 0, duration: 0.75, ease: 'power3.out', stagger: 0.08, delay: 0.15 });
}

/* ---------- 3D: one long banquet table seen from the ceiling ---------- */
const TABLE_L = 11.6;
const TABLE_W = 1.3;
const TOP_Y = 0.76;
const PLACES_PER_SIDE = 10;
const PLACE_GAP = TABLE_L / PLACES_PER_SIDE;
const CAM_FOV = 34;
const FOCUS = [ // per course state: table-local x of focus, height factor (1 = whole table)
  { t: 0, x: 0, h: 1.05 },
  { t: 1, x: -1.2, h: 0.82 },
  { t: 2, x: -3.2, h: 0.5 },
  { t: 3, x: -0.8, h: 0.4 },
  { t: 4, x: 1.6, h: 0.44 },
  { t: 5, x: 3.6, h: 0.38 },
  { t: 6, x: 0, h: 1.0 },
];
const FOOD = { rice: '#EFE7D2', dhal: '#E2A835', curry: '#9E3A1D', greens: '#5D8A2E', bite: '#C98B3C', cake: '#6B3F22', cream: '#EAD9B7', berry: '#8E1F3C', mango: '#F2A541', papaya: '#E8743B' };

function linenTexture(T, w = 512, h = 512, tint = '#F4F3EE') {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d'); g.fillStyle = tint; g.fillRect(0, 0, w, h);
  for (let y = 0; y < h; y += 2) { g.fillStyle = `rgba(0,0,0,${0.015 + Math.random() * 0.02})`; g.fillRect(0, y, w, 1); }
  for (let x = 0; x < w; x += 3) { g.fillStyle = `rgba(0,0,0,${0.01 + Math.random() * 0.018})`; g.fillRect(x, 0, 1, h); }
  const tex = new T.CanvasTexture(c); tex.wrapS = tex.wrapT = T.RepeatWrapping; tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 4;
  return tex;
}
function floorTexture(T) {
  const c = document.createElement('canvas'); c.width = c.height = 512;
  const g = c.getContext('2d'); g.fillStyle = '#1F1F1E'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 9000; i++) { const v = Math.random(); g.fillStyle = `rgba(${v > 0.5 ? 255 : 0},${v > 0.5 ? 255 : 0},${v > 0.5 ? 255 : 0},${0.02 + Math.random() * 0.03})`; g.fillRect(Math.random() * 512, Math.random() * 512, 2, 2); }
  g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 2;
  for (let x = 0; x <= 512; x += 128) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 512); g.stroke(); }
  for (let y = 0; y <= 512; y += 128) { g.beginPath(); g.moveTo(0, y); g.lineTo(512, y); g.stroke(); }
  const tex = new T.CanvasTexture(c); tex.wrapS = tex.wrapT = T.RepeatWrapping; tex.repeat.set(14, 14); tex.colorSpace = T.SRGBColorSpace;
  return tex;
}
function woodTexture(T) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 64;
  const g = c.getContext('2d'); g.fillStyle = '#4A3424'; g.fillRect(0, 0, 256, 64);
  for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(20,10,5,${Math.random() * 0.25})`; g.fillRect(0, Math.random() * 64, 256, 1 + Math.random() * 2); }
  const tex = new T.CanvasTexture(c); tex.colorSpace = T.SRGBColorSpace; return tex;
}

function buildScene(T, canvas) {
  const mobile = matchMedia('(max-width: 767px)').matches;
  const renderer = new T.WebGLRenderer({ canvas, antialias: !mobile, alpha: false, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, mobile ? 1.5 : 2));
  renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap;
  const scene = new T.Scene(); scene.background = new T.Color('#1E1E1E');
  scene.fog = new T.Fog('#1E1E1E', 18, 42);
  const pmrem = new T.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new T.RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.45;
  const camera = new T.PerspectiveCamera(CAM_FOV, 1, 0.1, 80);

  const hemi = new T.HemisphereLight('#FFFFFF', '#2A2A28', 0.9); scene.add(hemi);
  const sun = new T.DirectionalLight('#FFF4E6', 2.1); sun.position.set(-3, 14, 4); sun.castShadow = true;
  sun.shadow.mapSize.set(mobile ? 1024 : 2048, mobile ? 1024 : 2048);
  Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 5, bottom: -5, near: 2, far: 30 }); sun.shadow.bias = -0.0004; sun.shadow.radius = 4;
  scene.add(sun);

  const floor = new T.Mesh(new T.PlaneGeometry(80, 80), new T.MeshStandardMaterial({ map: floorTexture(T), roughness: 0.92, metalness: 0 }));
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);

  const table = new T.Group(); scene.add(table);
  const linenMap = linenTexture(T); linenMap.repeat.set(8, 1);
  const mats = {
    wood: new T.MeshStandardMaterial({ map: woodTexture(T), roughness: 0.6 }),
    linen: new T.MeshStandardMaterial({ map: linenMap, roughness: 0.95, color: '#FFFFFF' }),
    runner: new T.MeshStandardMaterial({ color: '#93C572', roughness: 0.85 }),
    porcelain: new T.MeshPhysicalMaterial({ color: '#FBFAF6', roughness: 0.25, clearcoat: 0.8, clearcoatRoughness: 0.15 }),
    charger: new T.MeshStandardMaterial({ color: '#3A3B38', roughness: 0.55, metalness: 0.1 }),
    metal: new T.MeshStandardMaterial({ color: '#D8D8D2', roughness: 0.22, metalness: 1 }),
    glass: new T.MeshPhysicalMaterial({ color: '#FFFFFF', roughness: 0.05, metalness: 0, transparent: true, opacity: 0.28, clearcoat: 1 }),
    napkin: new T.MeshStandardMaterial({ map: linenTexture(T, 128, 128, '#EDEBE3'), roughness: 0.95 }),
    chair: new T.MeshStandardMaterial({ color: '#2E2B28', roughness: 0.7 }),
    candle: new T.MeshStandardMaterial({ color: '#F6F1E4', roughness: 0.6 }),
    flame: new T.MeshBasicMaterial({ color: '#FFD9A0' }),
    leaf: new T.MeshStandardMaterial({ color: '#6E9E4A', roughness: 0.7 }),
    bloom: new T.MeshStandardMaterial({ color: '#FBFAF4', roughness: 0.8 }),
    food: new T.MeshStandardMaterial({ color: '#FFFFFF', roughness: 0.65 }),
    board: new T.MeshStandardMaterial({ map: woodTexture(T), roughness: 0.5, color: '#C9A27E' }),
  };
  const shadow = (m, cast = true, recv = true) => { m.castShadow = cast; m.receiveShadow = recv; return m; };

  // Bare table and chairs
  const top = shadow(new T.Mesh(new T.BoxGeometry(TABLE_L, 0.05, TABLE_W), mats.wood)); top.position.y = TOP_Y - 0.03; table.add(top);
  const cloth = new T.Group(); table.add(cloth);
  const clothTop = shadow(new T.Mesh(new T.BoxGeometry(TABLE_L + 0.12, 0.012, TABLE_W + 0.12), mats.linen), false, true);
  clothTop.position.y = TOP_Y + 0.002; cloth.add(clothTop);
  for (const sz of [-1, 1]) { const d = shadow(new T.Mesh(new T.BoxGeometry(TABLE_L + 0.12, 0.42, 0.012), mats.linen)); d.position.set(0, TOP_Y - 0.2, sz * (TABLE_W / 2 + 0.06)); cloth.add(d); }
  const runner = shadow(new T.Mesh(new T.BoxGeometry(TABLE_L * 0.94, 0.006, 0.36), mats.runner), false, true); runner.position.y = TOP_Y + 0.012; table.add(runner);

  const dummy = new T.Object3D();
  const places = [];
  for (let side = 0; side < 2; side++) for (let i = 0; i < PLACES_PER_SIDE; i++) {
    const x = -TABLE_L / 2 + PLACE_GAP * (i + 0.5); const sz = side === 0 ? -1 : 1;
    places.push({ x, z: sz * (TABLE_W / 2 - 0.27), sz, order: i + side * 0.5, ry: side === 0 ? 0 : Math.PI, jitter: Math.random() });
  }
  const N = places.length;
  const inst = (geo, mat, count, cast = true) => { const m = new T.InstancedMesh(geo, mat, count); m.castShadow = cast; m.receiveShadow = true; m.instanceMatrix.setUsage(35048); table.add(m); return m; };
  const setI = (mesh, i, x, y, z, s = 1, ry = 0, sx = 1, sy = 1, sz = 1, rx = 0, rz = 0) => {
    dummy.position.set(x, y, z); dummy.rotation.set(rx, ry, rz); dummy.scale.set(s * sx, s * sy, s * sz); dummy.updateMatrix(); mesh.setMatrixAt(i, dummy.matrix);
  };

  const plateGeo = new T.LatheGeometry([new T.Vector2(0, 0), new T.Vector2(0.09, 0), new T.Vector2(0.1, 0.004), new T.Vector2(0.135, 0.014), new T.Vector2(0.14, 0.016), new T.Vector2(0.136, 0.018), new T.Vector2(0.1, 0.008), new T.Vector2(0, 0.008)], 40);
  const glassGeo = new T.LatheGeometry([new T.Vector2(0, 0), new T.Vector2(0.035, 0), new T.Vector2(0.035, 0.004), new T.Vector2(0.004, 0.01), new T.Vector2(0.004, 0.09), new T.Vector2(0.04, 0.13), new T.Vector2(0.042, 0.19), new T.Vector2(0.039, 0.19), new T.Vector2(0.037, 0.135), new T.Vector2(0.004, 0.1)], 28);
  const bowlGeo = new T.LatheGeometry([new T.Vector2(0, 0), new T.Vector2(0.06, 0), new T.Vector2(0.11, 0.03), new T.Vector2(0.15, 0.075), new T.Vector2(0.146, 0.078), new T.Vector2(0.105, 0.036), new T.Vector2(0, 0.012)], 36);

  const chairs = inst(new T.BoxGeometry(0.44, 0.05, 0.42), mats.chair, N);
  const chairBacks = inst(new T.BoxGeometry(0.44, 0.42, 0.05), mats.chair, N);
  const chargers = inst(new T.CylinderGeometry(0.165, 0.165, 0.008, 40), mats.charger, N);
  const plates = inst(plateGeo, mats.porcelain, N);
  const glasses = inst(glassGeo, mats.glass, N, false);
  const forks = inst(new T.BoxGeometry(0.016, 0.004, 0.19), mats.metal, N);
  const knives = inst(new T.BoxGeometry(0.016, 0.004, 0.21), mats.metal, N);
  const napkins = inst(new T.BoxGeometry(0.11, 0.022, 0.17), mats.napkin, N);

  // Food on plates: per-instance colours
  const bites = inst(new T.CylinderGeometry(0.026, 0.028, 0.022, 14), mats.food, N * 3 + 36);
  const toppings = inst(new T.SphereGeometry(0.013, 10, 8), mats.food, N * 3 + 36);
  const rice = inst(new T.SphereGeometry(0.07, 18, 12), mats.food, N + 2);
  const curries = inst(new T.SphereGeometry(0.035, 14, 10), mats.food, N * 3);
  const sweets = inst(new T.CylinderGeometry(0.036, 0.036, 0.04, 20), mats.food, N);
  const berries = inst(new T.SphereGeometry(0.014, 10, 8), mats.food, N);
  const fruit = inst(new T.SphereGeometry(0.03, 10, 8), mats.food, 54);
  const col = new T.Color();
  const paint = (mesh, i, hex) => mesh.setColorAt(i, col.set(hex));
  const biteCols = ['#C98B3C', '#B9772E', '#D9A55A'];
  const topCols = ['#93C572', '#B23A2A', '#F2D48A'];
  for (let i = 0; i < N * 3 + 36; i++) { paint(bites, i, biteCols[i % 3]); paint(toppings, i, topCols[(i * 7) % 3]); }
  for (let i = 0; i < N + 2; i++) paint(rice, i, FOOD.rice);
  for (let i = 0; i < N * 3; i++) paint(curries, i, [FOOD.dhal, FOOD.curry, FOOD.greens][i % 3]);
  for (let i = 0; i < N; i++) { paint(sweets, i, i % 2 ? FOOD.cream : FOOD.cake); paint(berries, i, FOOD.berry); }
  for (let i = 0; i < 54; i++) paint(fruit, i, [FOOD.mango, FOOD.papaya, '#E9C94A', '#B8282E'][i % 4]);

  // Runner pieces: candles, greens, boards and bowls (plain meshes)
  const runnerX = (k, n) => -TABLE_L * 0.42 + (TABLE_L * 0.84) * (k / (n - 1));
  const candles = []; const flames = []; const greens = [];
  for (let k = 0; k < 7; k++) {
    const x = runnerX(k, 7);
    const c = shadow(new T.Mesh(new T.CylinderGeometry(0.026, 0.028, 0.2, 18), mats.candle)); c.position.set(x, TOP_Y + 0.11, 0); table.add(c); candles.push(c);
    const f = new T.Mesh(new T.SphereGeometry(0.018, 12, 10), mats.flame); f.scale.set(1, 1.8, 1); f.position.set(x, TOP_Y + 0.235, 0); table.add(f); flames.push(f);
    const g = new T.Group(); g.position.set(x + 0.22, TOP_Y + 0.02, 0);
    for (let j = 0; j < 7; j++) { const leaf = shadow(new T.Mesh(new T.SphereGeometry(0.05, 10, 8), j % 3 ? mats.leaf : mats.bloom)); leaf.scale.set(1.3, 0.45, 0.8); leaf.position.set(Math.cos(j * 0.9) * 0.08, 0.01 + (j % 3 ? 0 : 0.03), Math.sin(j * 1.3) * 0.08); g.add(leaf); }
    table.add(g); greens.push(g);
  }
  const lights = [0, 2, 4, 6].map((k) => { const l = new T.PointLight('#FFB866', 0, 3.2, 1.6); l.position.set(runnerX(k, 7), TOP_Y + 0.4, 0); table.add(l); return l; });
  const boards = []; for (let k = 0; k < 4; k++) { const b = shadow(new T.Mesh(new T.BoxGeometry(0.85, 0.025, 0.2), mats.board)); b.position.set(runnerX(k, 4) * 0.92 + 0.6, TOP_Y + 0.025, 0); table.add(b); boards.push(b); }
  const bowls = []; const fills = []; const bowlCols = [FOOD.dhal, FOOD.curry, FOOD.greens, FOOD.curry, FOOD.dhal, FOOD.greens];
  for (let k = 0; k < 6; k++) {
    const b = shadow(new T.Mesh(bowlGeo, mats.porcelain)); b.position.set(runnerX(k, 6) * 0.9 + 0.55, TOP_Y + 0.016, 0); table.add(b); bowls.push(b);
    const f = new T.Mesh(new T.CylinderGeometry(0.12, 0.12, 0.012, 28), new T.MeshStandardMaterial({ color: bowlCols[k], roughness: 0.4 })); f.position.copy(b.position); f.position.y += 0.06; table.add(f); fills.push(f);
  }
  const fruitPlates = []; for (let k = 0; k < 3; k++) { const p = shadow(new T.Mesh(plateGeo, mats.porcelain)); p.scale.set(1.6, 1, 1.6); p.position.set(runnerX(k, 3) * 0.85 + 0.4, TOP_Y + 0.016, 0); table.add(p); fruitPlates.push(p); }

  const S = { t: 0, hero: 0, yaw: 0, dragYaw: 0, px: 0, py: 0, time: 0, aspect: 1 };
  const focusAt = (t) => {
    let a = FOCUS[0], b = FOCUS[FOCUS.length - 1];
    for (let i = 0; i < FOCUS.length - 1; i++) if (t >= FOCUS[i].t && t <= FOCUS[i + 1].t) { a = FOCUS[i]; b = FOCUS[i + 1]; break; }
    const k = smooth((t - a.t) / Math.max(0.0001, b.t - a.t));
    return { x: lerp(a.x, b.x, k), h: lerp(a.h, b.h, k) };
  };
  const pop = (k) => { k = clamp(k); return k < 0.7 ? easeOut(k / 0.7) * 1.08 : 1.08 - 0.08 * smooth((k - 0.7) / 0.3); };
  const stagger = (k, p, span = 0.55) => clamp((k - p.order / (PLACES_PER_SIDE * 1.15) * span) / (1 - span));
  const tmp = new T.Vector3();

  function update() {
    const t = S.t;
    const k1 = clamp(t), k2 = clamp(t - 1), k3 = clamp(t - 2), k4 = clamp(t - 3), k5 = clamp(t - 4), k6 = clamp(t - 5);
    // Cloth unrolls from the left end, runner follows
    const c = smooth(k1 / 0.75);
    cloth.scale.x = Math.max(0.0001, c); cloth.position.x = -TABLE_L / 2 * (1 - c);
    cloth.visible = c > 0.001;
    const r = smooth((k1 - 0.55) / 0.45);
    runner.scale.x = Math.max(0.0001, r); runner.position.x = -TABLE_L * 0.47 * (1 - r); runner.visible = r > 0.001;

    const out4 = 1 - smooth((k4 - 0.05) / 0.3); // starters leave as mains arrive
    const out5 = 1 - smooth((k5 - 0.05) / 0.3); // mains leave as dessert arrives
    const eat6 = 1 - smooth(k6 / 0.5); // food finished
    for (let i = 0; i < N; i++) {
      const p = places[i];
      const wx = p.x; const z = p.z; const s = p.sz;
      // chairs (pushed back after the meal)
      const back = smooth((k6 - 0.2) / 0.6) * (0.18 + p.jitter * 0.22);
      const cz = s * (TABLE_W / 2 + 0.32 + back);
      const cry = (p.jitter - 0.5) * 0.35 * smooth(k6);
      setI(chairs, i, wx, 0.45, cz, 1, cry); setI(chairBacks, i, wx + Math.sin(cry) * 0.2 * s, 0.68, cz + s * 0.2 * Math.cos(cry), 1, cry);
      // settings drop in
      const ks = stagger(k2, p); const sc = pop(ks); const dy = (1 - easeOut(ks)) * 0.9; const vis = ks > 0 ? 1 : 0.0001;
      setI(chargers, i, wx, TOP_Y + 0.012 + dy, z, sc * vis);
      setI(plates, i, wx, TOP_Y + 0.016 + dy * 1.1, z, sc * vis);
      setI(forks, i, wx - 0.22 * (s < 0 ? 1 : -1), TOP_Y + 0.012 + dy * 1.2, z, vis, 0);
      setI(knives, i, wx + 0.22 * (s < 0 ? 1 : -1), TOP_Y + 0.012 + dy * 1.25, z, vis, 0);
      setI(glasses, i, wx + 0.2 * (s < 0 ? 1 : -1), TOP_Y + 0.008 + dy * 1.4, z - s * 0.2, sc * vis);
      // napkin: folded at the left, then dropped on the plate after the meal
      const nk = smooth((k6 - 0.1) / 0.5);
      const nx = lerp(wx - 0.32 * (s < 0 ? 1 : -1), wx + (p.jitter - 0.5) * 0.06, nk); const nz = lerp(z, z - s * 0.02, nk);
      setI(napkins, i, nx, TOP_Y + 0.016 + dy * 1.3 + nk * 0.03, nz, vis, nk * (p.jitter * 2 - 1), 1 + nk * 0.4, 1 - nk * 0.2, 1 - nk * 0.15, nk * 0.25, nk * (p.jitter - 0.5) * 0.4);
      // starters: three bites per plate
      const kb = stagger(k3, p, 0.45) * out4;
      for (let j = 0; j < 3; j++) {
        const a = (j / 3) * Math.PI * 2 + p.jitter; const bx = wx + Math.cos(a) * 0.055; const bz = z + Math.sin(a) * 0.055; const ss = pop(clamp(kb * 1.3 - j * 0.1));
        setI(bites, i * 3 + j, bx, TOP_Y + 0.034, bz, ss || 0.0001);
        setI(toppings, i * 3 + j, bx, TOP_Y + 0.05, bz, ss || 0.0001);
      }
      // mains: rice mound and three curries
      const km = stagger(k4, p, 0.45) * out5 * (1 - 0) ;
      const kmEat = km * (k6 > 0 ? eat6 : 1);
      setI(rice, i, wx - 0.02, TOP_Y + 0.03, z, pop(kmEat) || 0.0001, 0, 1, 0.42, 1);
      for (let j = 0; j < 3; j++) { const a = -0.7 + j * 0.7; setI(curries, i * 3 + j, wx + Math.cos(a) * 0.07 * (s < 0 ? 1 : -1), TOP_Y + 0.026, z + Math.sin(a) * 0.07, pop(clamp(kmEat * 1.2 - j * 0.12)) || 0.0001, 0, 1, 0.38, 1); }
      // dessert
      const kd = stagger(k5, p, 0.45) * eat6;
      setI(sweets, i, wx, TOP_Y + 0.04, z, pop(kd) || 0.0001);
      setI(berries, i, wx, TOP_Y + 0.07, z, pop(clamp(kd * 1.3 - 0.2)) || 0.0001);
    }
    // board bites on the runner
    const kbo = smooth((k3 - 0.25) / 0.5) * out4;
    boards.forEach((b, k) => { b.scale.setScalar(Math.max(0.0001, pop(kbo))); b.visible = kbo > 0.001; });
    for (let j = 0; j < 36; j++) {
      const b = boards[Math.floor(j / 9)]; const bx = b.position.x - 0.34 + (j % 9) * 0.085; const ss = pop(clamp(kbo * 1.4 - (j % 9) * 0.04)) || 0.0001;
      setI(bites, N * 3 + j, bx, TOP_Y + 0.05, 0, ss); setI(toppings, N * 3 + j, bx, TOP_Y + 0.066, 0, ss);
    }
    // bowls and rice platters
    const kbw = smooth((k4 - 0.2) / 0.5) * out5;
    bowls.forEach((b, k) => { const s = pop(clamp(kbw * 1.3 - k * 0.05)) || 0.0001; b.scale.setScalar(s); fills[k].scale.setScalar(s); b.visible = fills[k].visible = kbw > 0.001; });
    setI(rice, N, -TABLE_L * 0.38, TOP_Y + 0.05, 0, pop(kbw) * 2.2 || 0.0001, 0, 1.6, 0.45, 1);
    setI(rice, N + 1, TABLE_L * 0.36, TOP_Y + 0.05, 0, pop(kbw) * 2.2 || 0.0001, 0, 1.6, 0.45, 1);
    // fruit plates
    const kf = smooth((k5 - 0.2) / 0.5) * (1 - smooth((k6 - 0.3) / 0.6) * 0.7);
    fruitPlates.forEach((pl, k) => { pl.visible = kf > 0.001; pl.scale.set(1.6 * pop(kf), 1, 1.6 * pop(kf)); });
    for (let j = 0; j < 54; j++) { const pl = fruitPlates[Math.floor(j / 18)]; const a = j * 2.39996; const rr = 0.04 + 0.15 * Math.sqrt((j % 18) / 18); setI(fruit, j, pl.position.x + Math.cos(a) * rr, TOP_Y + 0.045, Math.sin(a) * rr, pop(clamp(kf * 1.4 - (j % 18) * 0.02)) || 0.0001, a, 1, 0.7, 1.2); }
    // candles and greens with the settings; flames light up at the end
    const kc = smooth((k2 - 0.3) / 0.6);
    candles.forEach((cd, k) => { const s = Math.max(0.0001, pop(clamp(kc * 1.3 - k * 0.05))); cd.scale.setScalar(s); greens[k].scale.setScalar(s); cd.visible = greens[k].visible = kc > 0.001; });
    const lit = smooth((k6 - 0.15) / 0.6);
    flames.forEach((f, k) => { const fl = 1 + Math.sin(S.time * 9 + k * 1.7) * 0.08 + Math.sin(S.time * 23 + k) * 0.05; f.visible = lit > 0.02; f.scale.set(lit * fl, lit * 1.8 * fl, lit * fl); });
    lights.forEach((l, k) => { l.intensity = lit * (1.6 + Math.sin(S.time * 11 + k) * 0.15); });
    hemi.intensity = lerp(0.9, 0.16, lit); sun.intensity = lerp(2.1, 0.25, lit); scene.environmentIntensity = lerp(0.45, 0.12, lit);
    renderer.toneMappingExposure = lerp(1.0, 0.9, lit);
    [chairs, chairBacks, chargers, plates, glasses, forks, knives, napkins, bites, toppings, rice, curries, sweets, berries, fruit].forEach((m) => { m.instanceMatrix.needsUpdate = true; });

    // Camera over the table
    const portrait = S.aspect < 0.9;
    table.rotation.y = (portrait ? Math.PI / 2 : 0) + lerp(-0.22, 0, smooth(S.hero)) + S.dragYaw;
    const f = focusAt(t);
    const span = portrait ? TABLE_L + 1.2 : TABLE_L + 2.2; const vfov = (CAM_FOV * Math.PI) / 180;
    const fitH = portrait ? span / (2 * Math.tan(vfov / 2)) : span / (2 * Math.tan(vfov / 2) * S.aspect);
    const heroLift = lerp(1.18, 1, smooth(S.hero));
    const h = Math.max(3.2, fitH * f.h * heroLift);
    tmp.set(f.x, TOP_Y, 0); table.localToWorld(tmp);
    const lean = 0.3 + 0.1 * (1 - smooth(S.hero));
    camera.position.set(tmp.x + S.px * 0.35, h, tmp.z + h * lean + S.py * 0.25);
    camera.lookAt(tmp.x, TOP_Y, tmp.z);
  }

  function resize() {
    const w = canvas.clientWidth || innerWidth; const h = canvas.clientHeight || innerHeight;
    renderer.setSize(w, h, false); camera.aspect = w / h; S.aspect = w / h; camera.updateProjectionMatrix();
  }
  function render(dt = 0) { S.time += dt; update(); renderer.render(scene, camera); }
  resize();
  return { S, render, resize, renderer };
}

/* Napkin overlay: folded linen that opens into each course's photo */
function napkinFrame(el, id, p) {
  // p: 0..1 progress through a course section
  const unfold = clamp((p - 0.36) / 0.26);
  const push = smooth((p - 0.62) / 0.2);
  const leave = smooth((p - 0.88) / 0.12);
  const appear = smooth((p - 0.28) / 0.1);
  el.style.setProperty('--fold-r', `${-180 * (1 - smooth(unfold / 0.5))}deg`);
  el.style.setProperty('--fold-b', `${180 * (1 - smooth((unfold - 0.5) / 0.5))}deg`);
  const n = el.offsetWidth || 1;
  const cover = Math.max(innerWidth / n, innerHeight / n) * 1.08;
  const scale = lerp(lerp(0.55, 1, smooth(unfold)), cover, push);
  const cx = el.offsetLeft + n / 2; const cy = el.offsetTop + n / 2;
  const tx = lerp(0, innerWidth / 2 - cx, push); const ty = lerp(0, innerHeight / 2 - cy, push) - leave * innerHeight * 0.08;
  const tilt = (1 - smooth(unfold)) * 28 * (1 - push);
  el.style.transform = `translate(${tx}px, ${ty}px) rotateX(${tilt}deg) rotateZ(${(1 - push) * -4}deg) scale(${scale})`;
  el.style.opacity = String(appear * (1 - leave));
  const url = `url("${PHOTO(COURSE_PHOTOS[id], 1600)}")`;
  if (el.dataset.id !== id) { el.dataset.id = id; el.style.setProperty('--photo', url); }
}

let sceneApi = null;
async function startScene() {
  const canvas = document.getElementById('scene');
  const lowPower = (navigator.hardwareConcurrency || 8) <= 2;
  const gl = (() => { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch { return false; } })();
  if (!canvas || reduceMotion || !gl || lowPower || !window.gsap || !window.ScrollTrigger) return;
  let T;
  try { T = await import('./assets/vendor/three-lite.min.js'); } catch (err) { console.warn('3D library did not load', err); return; }
  try {
    document.documentElement.classList.add('has-3d');
    sceneApi = buildScene(T, canvas);
  } catch (err) {
    console.warn('3D scene could not start', err);
    document.documentElement.classList.remove('has-3d');
    return;
  }
  const { S, render, resize } = sceneApi;
  COURSE_IDS.forEach((id) => { const im = new Image(); im.src = PHOTO(COURSE_PHOTOS[id], 1600); });
  const gsap = window.gsap; gsap.registerPlugin(window.ScrollTrigger);
  const napkin = document.getElementById('napkin');
  const hint = document.getElementById('drag-hint');
  const prog = new Array(COURSE_IDS.length).fill(0);
  let heroP = 0;
  window.ScrollTrigger.create({ trigger: '#hero', start: 'top top', end: 'bottom top', onUpdate: (s) => { heroP = s.progress; } });
  COURSE_IDS.forEach((id, i) => {
    window.ScrollTrigger.create({ trigger: `#${id}`, start: 'top top', end: 'bottom bottom',
      onUpdate: (s) => { prog[i] = s.progress; },
      onToggle: (s) => document.getElementById(id).classList.toggle('is-on', s.isActive) });
  });
  // Drag to turn the table, pointer to lean the camera
  let drag = null; let targetYaw = 0;
  canvas.addEventListener('pointerdown', (e) => { drag = { x: e.clientX, y: targetYaw }; canvas.classList.add('is-drag'); canvas.setPointerCapture(e.pointerId); hint.style.opacity = '0'; });
  canvas.addEventListener('pointermove', (e) => { if (drag) targetYaw = clamp(drag.y + (e.clientX - drag.x) / innerWidth * 1.6, -0.6, 0.6); });
  const end = () => { drag = null; canvas.classList.remove('is-drag'); };
  canvas.addEventListener('pointerup', end); canvas.addEventListener('pointercancel', end);
  addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') { S.tpx = e.clientX / innerWidth - 0.5; S.tpy = e.clientY / innerHeight - 0.5; } }, { passive: true });
  addEventListener('resize', () => { resize(); window.ScrollTrigger.refresh(); });

  let visible = true; let tStateSmooth = 0;
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(document.getElementById('story'));
  gsap.ticker.add((time, delta) => {
    if (!visible) return;
    // course state: each course is set during the first 34% of its section
    let t = 0; let active = -1; let ap = 0;
    for (let i = 0; i < prog.length; i++) { if (prog[i] > 0) { t = i + clamp(prog[i] / 0.34); active = i; ap = prog[i]; } }
    tStateSmooth += (t - tStateSmooth) * 0.14;
    S.t = tStateSmooth; S.hero = heroP;
    S.dragYaw += (targetYaw - S.dragYaw) * 0.08;
    if (!drag) targetYaw *= 0.995;
    S.px += ((S.tpx || 0) - S.px) * 0.05; S.py += ((S.tpy || 0) - S.py) * 0.05;
    if (active >= 0 && ap < 1) napkinFrame(napkin, COURSE_IDS[active], ap); else napkin.style.opacity = '0';
    render(Math.min(delta, 50) / 1000);
  });
  window.__longLinen = { started: true };
}

setupMenu();
setupGallery();
setupPlanner();
const boot = () => { heroIn(); startScene(); };
if (document.readyState === 'complete') boot(); else addEventListener('load', boot);
