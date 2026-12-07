// =====================================================================
//  Micks AutoMix – Kassetten-Drehregler
// ---------------------------------------------------------------------
//  Statt eines normalen Schiebereglers gibt es eine Kassette:
//  Man dreht an einer Spule (mit Maus, Finger oder Mausrad).
//  Das Band wickelt sich von links nach rechts – und das Auto
//  zerfällt dabei in seine Einzelteile. Zurückdrehen = zusammenbauen.
// =====================================================================

const NS = 'http://www.w3.org/2000/svg';
const UMDREHUNGEN = 2.5;           // so oft muss man drehen: komplett -> alle Teile
const R_MIN = 15, R_MAX = 34;      // Bandwickel: leer / voll
const SPULE_L = { x: 120, y: 118 }, SPULE_R = { x: 220, y: 118 };

function el(name, attrs = {}, eltern) {
  const e = document.createElementNS(NS, name);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
  if (eltern) eltern.appendChild(e);
  return e;
}

function nabe(eltern, mitte) {
  const g = el('g', { class: 'nabe' }, eltern);
  el('circle', { cx: 0, cy: 0, r: 13, fill: '#e9e4d8', stroke: '#9c958a', 'stroke-width': 1 }, g);
  el('circle', { cx: 0, cy: 0, r: 6, fill: '#1c1f26' }, g);
  for (let i = 0; i < 6; i++) {
    el('rect', { x: -1.6, y: -6, width: 3.2, height: 4, fill: '#e9e4d8', transform: `rotate(${i * 60})` }, g);
  }
  g.setAttribute('transform', `translate(${mitte.x} ${mitte.y})`);
  return g;
}

export function erstelleKassette(container, beiDrehen) {
  const svg = el('svg', { viewBox: '0 0 340 210', class: 'kassette', role: 'slider', tabindex: 0,
    'aria-label': 'Kassette drehen: Auto zerlegen oder zusammenbauen', 'aria-valuemin': 0, 'aria-valuemax': 100 });
  container.appendChild(svg);

  // Gehäuse
  el('rect', { x: 4, y: 4, width: 332, height: 202, rx: 14, fill: 'url(#kGehaeuse)', stroke: '#4a505c', 'stroke-width': 2 }, svg);
  const defs = el('defs', {}, svg);
  const lg = el('linearGradient', { id: 'kGehaeuse', x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
  el('stop', { offset: '0', 'stop-color': '#2b2f38' }, lg);
  el('stop', { offset: '1', 'stop-color': '#16181d' }, lg);
  // Schrauben
  for (const [x, y] of [[18, 18], [322, 18], [18, 192], [322, 192], [170, 192]]) {
    el('circle', { cx: x, cy: y, r: 4, fill: '#5b616d' }, svg);
    el('line', { x1: x - 2.5, y1: y, x2: x + 2.5, y2: y, stroke: '#2b2f38', 'stroke-width': 1.2 }, svg);
  }
  // Etikett
  el('rect', { x: 28, y: 16, width: 284, height: 58, rx: 6, fill: '#f1e6cc' }, svg);
  el('rect', { x: 28, y: 16, width: 284, height: 10, rx: 3, fill: '#ff7a1a' }, svg);
  el('text', { x: 40, y: 46, class: 'k-titel' }, svg).textContent = 'MICKS AUTOMIX';
  el('text', { x: 300, y: 46, class: 'k-seite', 'text-anchor': 'end' }, svg).textContent = 'SEITE A';
  el('text', { x: 40, y: 64, class: 'k-klein' }, svg).textContent = '◀ zusammenbauen        ·        zerlegen ▶';
  // Sichtfenster
  el('rect', { x: 66, y: 84, width: 208, height: 68, rx: 34, fill: '#0b0d11', stroke: '#4a505c', 'stroke-width': 1.5 }, svg);

  // Band (Wickel) + Naben
  const wickelL = el('circle', { cx: SPULE_L.x, cy: SPULE_L.y, r: R_MAX, class: 'wickel' }, svg);
  const wickelR = el('circle', { cx: SPULE_R.x, cy: SPULE_R.y, r: R_MIN, class: 'wickel' }, svg);
  const nabeL = nabe(svg, SPULE_L), nabeR = nabe(svg, SPULE_R);
  // sichtbares Band unten
  const band = el('polyline', { fill: 'none', stroke: '#4a3122', 'stroke-width': 2.2 }, svg);
  // Bandführung unten
  el('path', { d: 'M70 206 L92 178 L248 178 L270 206 Z', fill: '#20232a', stroke: '#4a505c', 'stroke-width': 1.5 }, svg);
  for (const x of [112, 140, 200, 228]) el('rect', { x: x - 5, y: 186, width: 10, height: 10, rx: 2, fill: '#0b0d11' }, svg);
  // Zählwerk
  const zaehler = el('text', { x: 170, y: 172, class: 'k-zaehler', 'text-anchor': 'middle' }, svg);

  let wert = 0, soll = 0;   // wert = angezeigt, soll = Ziel beim Drehen
  function zeichne(e) {
    wert = e;
    const rL = Math.sqrt(R_MIN ** 2 + (R_MAX ** 2 - R_MIN ** 2) * (1 - e));
    const rR = Math.sqrt(R_MIN ** 2 + (R_MAX ** 2 - R_MIN ** 2) * e);
    wickelL.setAttribute('r', rL.toFixed(2));
    wickelR.setAttribute('r', rR.toFixed(2));
    const winkel = e * 360 * UMDREHUNGEN;
    nabeL.setAttribute('transform', `translate(${SPULE_L.x} ${SPULE_L.y}) rotate(${winkel})`);
    nabeR.setAttribute('transform', `translate(${SPULE_R.x} ${SPULE_R.y}) rotate(${winkel})`);
    band.setAttribute('points', `${SPULE_L.x - rL * 0.6},${SPULE_L.y + rL * 0.8} 92,178 248,178 ${SPULE_R.x + rR * 0.6},${SPULE_R.y + rR * 0.8}`);
    zaehler.textContent = String(Math.round(e * 100)).padStart(3, '0');
    svg.setAttribute('aria-valuenow', Math.round(e * 100));
  }
  zeichne(0);

  // --- Drehen mit Maus / Finger: Winkel um die nächste Spule messen
  let zieht = false, letzterWinkel = 0, spule = SPULE_L;
  function winkelVon(ev) {
    const r = svg.getBoundingClientRect();
    const sx = r.width / 340, sy = r.height / 210;
    return Math.atan2(ev.clientY - (r.top + spule.y * sy), ev.clientX - (r.left + spule.x * sx));
  }
  svg.addEventListener('pointerdown', ev => {
    const r = svg.getBoundingClientRect();
    const x = (ev.clientX - r.left) / r.width * 340;
    spule = x < 170 ? SPULE_L : SPULE_R;
    zieht = true; letzterWinkel = winkelVon(ev);
    svg.setPointerCapture(ev.pointerId);
    svg.classList.add('dreht');
  });
  svg.addEventListener('pointermove', ev => {
    if (!zieht) return;
    const w = winkelVon(ev);
    let d = w - letzterWinkel;
    if (d > Math.PI) d -= Math.PI * 2;
    if (d < -Math.PI) d += Math.PI * 2;
    letzterWinkel = w;
    soll = Math.min(1, Math.max(0, soll + d / (Math.PI * 2 * UMDREHUNGEN))); beiDrehen(soll);
  });
  const ende = () => { zieht = false; svg.classList.remove('dreht'); };
  svg.addEventListener('pointerup', ende);
  svg.addEventListener('pointercancel', ende);
  // Mausrad
  svg.addEventListener('wheel', ev => {
    ev.preventDefault();
    soll = Math.min(1, Math.max(0, soll + Math.sign(ev.deltaY) * 0.04)); beiDrehen(soll);
  }, { passive: false });
  // Tastatur
  svg.addEventListener('keydown', ev => {
    if (ev.key === 'ArrowRight' || ev.key === 'ArrowUp') { soll = Math.min(1, soll + 0.05); beiDrehen(soll); }
    if (ev.key === 'ArrowLeft' || ev.key === 'ArrowDown') { soll = Math.max(0, soll - 0.05); beiDrehen(soll); }
  });

  // setzeSoll: z. B. wenn die Vorspul-Tasten benutzt werden
  return { zeichne, setzeSoll: v => { soll = v; } };
}
