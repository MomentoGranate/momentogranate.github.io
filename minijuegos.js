// Los minijuegos de Tu carrera granate: duran pocos segundos y deciden lo que pasa. Mismo dibujo que los penales (app/retro.js).
// Se juegan con el dedo, el mouse o el teclado. k va de 0 (difícil) a 1 (fácil): sale del nivel y la cabeza del jugador.
import { el, poner, quieto } from './util.js';
import { son } from './premios.js';
import { pantalla, letras, aPantalla, alArco, LADO, PIEZAS } from './retro.js';
import { leer, patear, tiroRival, atajar, aGuante, pasea, QUIETAS } from './tanda.js';

const { lienzo, agranda, hoja, gente, carteles, pasto, fondo, red, palos, sombra, figura, corre, pose, entre, pelota, letra, puntea, largo, pix, arquero, FESTEJA, LAMENTA, DE_PIE, MIX, cla, su, sale, OSC, ORO, ROPA, liso, rayas, aros, franja, banda } = PIEZAS;
export const NOMBRES = { tiro: 'Remate', atajar: 'Atajada', quite: 'Quite', pase: 'Pase filtrado', gambeta: 'Gambeta', cabezazo: 'Cabezazo', pizarra: 'Pizarra', equilibrio: 'Equilibrio', jueguitos: 'Jueguitos', sprint: 'Pique' };
export const COMO = {
  tiro: 'Deslizá desde la pelota hasta donde querés que vaya. Rápido sale fuerte; con una curva, sale con comba.', atajar: 'Apoyá el dedo para que pateen y, sin soltar, mové los guantes al círculo dorado.',
  quite: 'El rival viene con la pelota. Tocá justo cuando la alarga.', pase: 'Tocá el lugar al que va tu compañero: la pelota tarda en llegar y los rivales la cortan.', gambeta: 'Esperá que el rival se tire y salí para el otro lado.',
  cabezazo: 'Viene el centro. Tocá para saltar justo cuando se cierra el círculo.', pizarra: 'Mirá el orden de la jugada y repetilo.', equilibrio: 'Te caés para un lado: tocá del otro para enderezarte. Son cinco segundos.', jueguitos: 'Tocá la pelota cuando baja. Que no se caiga.', sprint: 'Tocá izquierda, derecha, izquierda, derecha, lo más rápido que puedas. Con el mouse, hacé clic sin parar.',
};
// La ropa de los clubes de la carrera, solo colores. Los argentinos ya están en retro.js.
const AZ = '#1E3F94', BL = '#FFFFFF', NE = '#151515', RO = '#D4202C', VE = '#0B7A3B', CE = '#6FB7E6', AM = '#F4D000', MA = '#16284A', VI = '#5A3A93', NA = '#F2701D', GR = '#8E2433', mitad = (a, b) => rayas(a, b, 2);
const OTRA = { Genoa: [mitad(RO, MA), RO, MA, MA], Betis: [rayas(VE, BL), VE, BL, VE], Porto: [rayas(AZ, BL), AZ, AZ, BL], Benfica: [liso(RO), RO, BL, RO], Juventus: [rayas(NE, BL), NE, BL, BL], Lazio: [liso(CE), CE, BL, BL], Udinese: [rayas(NE, BL, 5), NE, NE, BL], Torino: [liso('#7B2A2A'), '#7B2A2A', BL, NE], Bologna: [rayas(RO, MA), RO, BL, MA], Parma: [liso(BL), BL, NE, BL], 'Real Sociedad': [rayas(AZ, BL), AZ, BL, AZ], Getafe: [liso('#1E4FA3'), '#1E4FA3', '#1E4FA3', '#1E4FA3'], Granada: [aros(RO, BL), RO, AZ, RO], Elche: [franja(BL, VE), BL, BL, BL], Braga: [liso(RO), BL, BL, RO], Olympiakos: [rayas(RO, BL), RO, RO, RO], Fiorentina: [liso(VI), VI, VI, VI],
  Cruzeiro: [liso(AZ), AZ, BL, BL], Gremio: [rayas(CE, NE), CE, NE, BL], Palmeiras: [liso(VE), VE, BL, VE], Santos: [liso(BL), BL, BL, BL], Corinthians: [liso(BL), BL, NE, BL], Toluca: [liso(RO), RO, RO, RO], 'Cruz Azul': [liso(AZ), AZ, BL, BL], Tigres: [liso(AM), AM, AZ, AM], 'Santos Laguna': [aros(VE, BL), VE, VE, BL], 'Atlanta United': [rayas(RO, NE, 5), RO, NE, RO], 'Columbus Crew': [liso(AM), AM, NE, AM], 'Colorado Rapids': [liso('#7A2638'), CE, '#7A2638', '#7A2638'], 'Colo Colo': [liso(BL), BL, NE, BL], 'Universidad de Chile': [liso(AZ), AZ, AZ, RO], Nacional: [liso(BL), BL, AZ, RO], Olimpia: [franja(BL, NE), BL, NE, BL], Libertad: [rayas(NE, BL), NE, NE, NE], 'Cerro Porteño': [rayas(AZ, RO), AZ, AZ, RO], Chacarita: [aros(RO, NE), RO, NE, RO], Almagro: [aros(AZ, NE), AZ, NE, NE], 'Los Andes': [rayas(RO, BL), RO, AZ, RO] };
const ARG = { River: 'river-plate', Boca: 'boca-juniors', Racing: 'racing-club', Independiente: 'independiente', 'San Lorenzo': 'san-lorenzo', Estudiantes: 'estudiantes-la-plata', Banfield: 'banfield', Temperley: 'temperley', Quilmes: 'quilmes', Atlanta: 'atlanta', Flamengo: 'flamengo', 'Deportivo Morón': 'deportivo-moron', 'Talleres de Escalada': 'talleres-remedios-de-escalada' };
const ropaDe = (club) => { if (!club || club === 'Lanús') return 'lanus'; if (ARG[club]) return ARG[club]; if (!OTRA[club]) return 'neutra'; ROPA[`c-${club}`] = OTRA[club]; return `c-${club}`; };

// ---------- La cancha de fondo: la tribuna salta y el pasto queda ----------
const fondos = {}; const cancha = (x, t, alto, salta = 1) => { const f = (fondos[alto] ??= (() => { const b = lienzo(LADO); carteles(b, alto, 14); pasto(b, alto + 14); return { b: b.canvas, g: [0, 1].map((i) => gente(alto, i)) }; })()); x.fillStyle = '#17050A'; x.fillRect(0, 0, LADO, LADO); f.g.forEach((q, i) => x.drawImage(q, 0, -Math.round((quieto() ? 0 : salta) * Math.abs(Math.sin(t / (salta > 2 ? 130 : 420) + i * 1.57))) - 2)); x.drawImage(f.b, 0, 0); };
const anillo = (x, X, Y, r, c = ORO, w = 2) => pix(x, (q) => { q.strokeStyle = c; q.lineWidth = w; q.beginPath(); q.arc(X, Y, r, 0, 7); q.stroke(); }, OSC, [X - r - 4, Y - r - 4, 2 * r + 8, 2 * r + 8]);
const barra = (x, v, y = 8) => { x.fillStyle = OSC; x.fillRect(19, y, 202, 8); x.fillStyle = ORO; x.fillRect(20, y + 1, Math.round(200 * cla(v)), 6); };

// Cada juego devuelve: paso(dt, t) avanza, pinta(x, t) dibuja, toca(x, y) y tecla(k) reciben lo que hace la persona.
// fin: { bien, txt } cuando terminó. t cuenta en milisegundos desde que empezó.
export const JUEGOS = {
  // El rival se acerca y la alarga: hay que meter el pie cuando la tiene lejos.
  quite(k, z, d) {
    const T = MIX(2700, 3900, k), per = MIX(620, 900, k), corte = MIX(0.74, 0.5, k), fase = z() * per * 0.5; let fin = null, yo = null, robada = 0;
    const s = (t) => Math.max(0, Math.sin(((t + fase) / per) * Math.PI * 2)), en = (t) => { const a = cla(t / T) ** 1.5; return { a, e: MIX(36, 88, a), y: MIX(100, 212, a), x: 120 + Math.sin(t / 420) * 16 * (1 - a) }; };
    const pel = (t) => { const r = en(t), q = s(t); return [r.x + 5, r.y + 2 + q * r.e * 0.4, r.e * 0.075]; };
    return { get fin() { return fin; },
      toca(x, y, t) { if (fin) return; const r = en(t); if (r.a < 0.22) return; yo = t; const ok = s(t) > corte; if (ok) robada = t; fin = ok ? { bien: true, txt: '¡LA ROBASTE!' } : { bien: false, txt: Math.cos(((t + fase) / per) * Math.PI * 2) > 0 || s(t) > 0.2 ? 'CASI' : 'LA TENÍA AL PIE' }; fin.t = t; },
      paso(dt, t) { if (!fin && t > T) fin = { bien: false, txt: 'SE TE FUE', t }; },
      pinta(x, t) {
        cancha(x, t, 62, fin?.bien ? 5 : 1); const u = fin && yo !== null ? yo : t, r = en(Math.min(u, T)), q = fin ? t - fin.t : 0, pasa = fin && !fin.bien ? q / 500 : 0, rx = r.x + pasa * 60, ry = r.y + pasa * 50;
        let [bx, by, br] = pel(Math.min(u, T)); if (fin?.bien) { const m = su(q / 300); bx = MIX(bx, 84, m); by = MIX(by, 222, m); br = 7; } else if (fin) { bx += pasa * 60; by += pasa * 50; }
        sombra(x, rx, ry, r.e * 0.28); figura(x, { x: rx, y: ry, e: r.e, p: fin?.bien ? entre(DE_PIE, LAMENTA, su(q / 300)) : corre(t / 75, false), ropa: d.riv }); sombra(x, bx, by + br * 0.8, br); pelota(x, bx, by, br, t / 90);
        if (!fin && r.a > 0.22 && k > 0.25 && s(t) > corte) anillo(x, bx, by, br + 6);
        const v = yo !== null ? su((t - yo) / 130) : 0, estira = pose({ kR: [0.16, 0.26], pR: [0.34, 0.06], lean: -0.05, eL: [-0.28, 0.66], mL: [-0.36, 0.7] }); sombra(x, MIX(52, 74, v), 234, 22); figura(x, { x: MIX(52, 74, v), y: 234, e: 86, p: fin?.bien && q > 420 ? FESTEJA(t) : entre(pose({ kR: [0.1, 0.22], kL: [-0.1, 0.22], c: [0, 0.43] }), estira, v), ropa: d.ropa, espalda: true, n: d.n });
        if (!fin && r.a < 0.22) letra(x, 'ESPERALO', 120, 36, 24, '#FFFFFF');
      } };
  },
  // Pase al hueco: la pelota tarda en llegar y los rivales se mueven.
  pase(k, z, d) {
    const YC = 98, Y0 = 214, V = 640, n = k < 0.35 ? 3 : 2, w = MIX(0.00185, 0.00125, k), f0 = z() * 6, filas = [[132, 40], [162, 50], [118, 36]].slice(0, n).map(([y, e], i) => ({ y, e, w: (0.0012 + 0.0007 * z()) * (i % 2 ? -1 : 1), f: z() * 6, a: 60 + 20 * z() })), rC = MIX(15, 25, k), rR = MIX(17, 10, k), L = 7000;
    const cx = (t) => 120 + 82 * Math.sin(t * w + f0), rx = (r, t) => 120 + r.a * Math.sin(t * r.w + r.f); let fin = null, tiro = null, mira = null;
    const manda = (X, t) => { const c = filas.map((r) => [r, (Y0 - r.y) / (Y0 - YC)]).sort((a, b) => a[1] - b[1]).find(([r, q]) => Math.abs(120 + (X - 120) * q - rx(r, t + V * q)) < rR), ll = Math.abs(X - cx(t + V)); tiro = { X, t, hasta: c ? c[1] : 1, bien: !c && ll < rC, txt: c ? 'LA CORTARON' : ll < rC ? '¡PASE DE GOL!' : 'NO LLEGÓ' }; son('golpe'); };
    return { get fin() { return fin; }, toca(X, Y, t) { if (!tiro && Y < 205) { const q = (Y0 - Math.min(Y, 200)) / (Y0 - YC); manda(120 + cla((X - 120) / Math.max(q, 0.35), -112, 112), t); } },
      tecla(c, t) { if (tiro) return; mira ??= 120; if (c === 'ArrowLeft') mira = Math.max(20, mira - 9); else if (c === 'ArrowRight') mira = Math.min(220, mira + 9); else if (c === ' ') manda(mira, t); },
      paso(dt, t) { if (fin) return; if (tiro && t > tiro.t + V * tiro.hasta) fin = { bien: tiro.bien, txt: tiro.txt, t }; else if (!tiro && t > L) fin = { bien: false, txt: 'TE LA SACARON', t }; },
      pinta(x, t) {
        cancha(x, t, 48, fin?.bien ? 5 : 1); const q = fin ? t - fin.t : 0, tt = fin ? fin.t : t, C = cx(tt), va = Math.cos(tt * w + f0) > 0; if (!tiro) barra(x, 1 - t / L);
        const gente2 = [...filas.map((r) => ({ y: r.y, pinta: () => { const X = rx(r, tt); sombra(x, X, r.y, r.e * 0.28); figura(x, { x: X, y: r.y, e: r.e, p: fin ? (fin.bien ? LAMENTA : DE_PIE) : corre(t / 90, false), ropa: d.riv }); } })), { y: YC, pinta: () => { sombra(x, C, YC, 10); figura(x, { x: C, y: YC, e: 36, p: fin?.bien ? FESTEJA(t) : fin ? LAMENTA : corre(t / 80, true), espalda: !fin, ropa: d.ropa, esp: va ? 1 : -1 }); if (!fin) { x.fillStyle = ORO; x.fillRect(Math.round(C) - 3, YC - 46, 7, 2); x.fillRect(Math.round(C) - 2, YC - 44, 5, 2); x.fillRect(Math.round(C) - 1, YC - 42, 3, 2); } } }].sort((a, b) => a.y - b.y); gente2.forEach((g) => g.pinta());
        if (mira !== null && !tiro) anillo(x, mira, YC, 7); sombra(x, 108, 232, 18); figura(x, { x: 108, y: 232, e: 70, p: tiro ? pose({ kR: [0.1, 0.33], pR: [0.07, 0.25], lean: -0.04, eL: [-0.26, 0.66], mL: [-0.34, 0.66] }) : pose({ c: [0, 0.47 + Math.sin(t / 300) * 0.006] }), ropa: d.ropa, espalda: true, n: d.n });
        const v = tiro ? Math.min(tiro.hasta, (tt - tiro.t) / V) : 0, bx = tiro ? MIX(122, tiro.X, v) : 122, by = MIX(222, YC, v) + (fin && !fin.bien ? q * 0.02 : 0), br = MIX(5.5, 2.6, v); sombra(x, bx, by + br, br); pelota(x, bx, by, br, v * 20);
      } };
  },
  // Uno contra uno: el rival se tira para un lado y hay que salir por el otro.
  gambeta(k, z, d) {
    const n = k > 0.62 ? 2 : 3, W = MIX(490, 780, k), l = Array.from({ length: n }, () => ({ esp: 620 + z() * 900, lado: z() < 0.5 ? -1 : 1, finta: z() < MIX(0.55, 0.15, k) })); let i = 0, t0 = 0, sale2 = null, fin = null, px = 120;
    const elige = (lado, t) => { if (fin || sale2) return; const r = l[i], u = t - t0; if (u < 260) return; if (u < r.esp) { fin = { bien: false, txt: 'TE LEYÓ', t, lado }; return; } if (lado === r.lado) { fin = { bien: false, txt: 'ERA PARA EL OTRO LADO', t, lado }; return; } sale2 = { lado, t }; son('da'); };
    return { get fin() { return fin; }, toca(x, y, t) { elige(x < 120 ? -1 : 1, t); }, tecla(c, t) { if (c === 'ArrowLeft') elige(-1, t); if (c === 'ArrowRight') elige(1, t); },
      paso(dt, t) { if (fin) return; if (sale2) { if (t - sale2.t > 520) { sale2 = null; if (++i === n) { i = n - 1; fin = { bien: true, txt: '¡LOS PASASTE!', t, todo: 1 }; } else t0 = t; } } else if (t - t0 > l[i].esp + W) fin = { bien: false, txt: 'TE LA SACÓ', t, lado: 0 }; },
      pinta(x, t) {
        cancha(x, t, 58, fin?.todo ? 5 : 1); const r = l[i], u = (fin ? fin.t : t) - t0, a = su(u / 560), q = sale2 ? (t - sale2.t) / 520 : 0, e = MIX(44, 80, a) + q * 26, y = MIX(118, 190, a) + q * 90, tira = su((u - r.esp) / 170), fi = r.finta && u < r.esp ? Math.sin(cla((u - r.esp + 420) / 300) * Math.PI) * 0.45 : 0, lado = r.lado, mx = sale2 ? sale2.lado : 0;
        for (let j = 0; j < n; j++) { x.fillStyle = OSC; x.fillRect(178 + j * 18, 8, 14, 14); x.fillStyle = j < i || fin?.todo ? ORO : '#5A1420'; x.fillRect(180 + j * 18, 10, 10, 10); }
        const X = 120 + lado * 40 * tira - lado * 20 * fi, tirada = pose({ c: [lado * 0.05, 0.36], lean: lado * 0.1, kR: [0.16, 0.2], kL: [-0.16, 0.2], pR: [lado > 0 ? 0.34 : 0.1, 0.02], pL: [lado < 0 ? -0.34 : -0.1, 0.02], eR: [0.26, 0.56], eL: [-0.26, 0.56], mR: [0.34, 0.5], mL: [-0.34, 0.5] }), espera = pose({ c: [0, 0.42], kR: [0.14, 0.22], kL: [-0.14, 0.22], pR: [0.13, 0.03 * Math.abs(Math.sin(t / 90))], pL: [-0.13, 0.03 * Math.abs(Math.cos(t / 90))], eR: [0.24, 0.56], eL: [-0.24, 0.56], mR: [0.3, 0.46], mL: [-0.3, 0.46] });
        if (!fin?.todo) { sombra(x, X, y, e * 0.3); figura(x, { x: X, y, e, p: entre(u < 420 ? corre(t / 90, false) : espera, tirada, Math.max(tira, fi)), ropa: d.riv }); }
        px += (120 + mx * 62 * sale(q) + (fin?.lado ?? 0) * 26 - px) * 0.3; const caido = fin && !fin.bien, by = 222; sombra(x, px, 236, 22); figura(x, { x: px, y: 236, e: 88, p: fin?.todo ? FESTEJA(t) : caido ? entre(DE_PIE, LAMENTA, su((t - fin.t) / 260)) : corre(t / 80, true), ropa: d.ropa, espalda: true, n: d.n }); const bx = caido ? MIX(px + 14, X, su((t - fin.t) / 260)) : px + 14 + Math.sin(t / 80) * 5; pelota(x, bx, caido ? MIX(by, y, su((t - fin.t) / 260)) : by + 6, 7, t / 70);
        if (!fin && !sale2 && k > 0.2 && u > r.esp) { const s = -lado, c = Math.floor(t / 110) % 2 ? ORO : '#FFFFFF'; for (let j = 0; j < 8; j++) { x.fillStyle = c; x.fillRect(120 + s * (100 - j * 2) - 1, 150 - j, 2, 2 * j + 2); } }
      } };
  },
  // El centro viene por el aire: saltar a tiempo.
  cabezazo(k, z, d) {
    const esp = 500 + z() * 800, V = MIX(1150, 1650, k), lado = z() < 0.5 ? -1 : 1, IDA = 200, M = MIX(56, 125, k), ideal = esp + V - IDA, PX = 120, PY = 116; let fin = null, salto = null;
    return { get fin() { return fin; }, toca(x, y, t) { if (salto === null && t > esp) { salto = t; son('toque'); } },
      paso(dt, t) { if (fin) return; if (t >= esp + V && (salto !== null || t > esp + V + 120)) { const err = salto === null ? 9999 : salto - ideal; const a = Math.abs(err); fin = a <= M ? { bien: true, txt: '¡GOLAZO DE CABEZA!', t, b: [0.72 * (z() < 0.5 ? -1 : 1), 0.45 + 0.3 * z()] } : a <= M * 2.1 ? { bien: false, txt: err < 0 ? 'SALTASTE ANTES' : 'SALTASTE TARDE', t, b: [err < 0 ? 0.3 : 1.25 * lado, err < 0 ? 1.5 : 0.7] } : { bien: false, txt: salto === null ? 'TE QUEDASTE PARADO' : err < 0 ? 'MUY TEMPRANO' : 'MUY TARDE', t, b: null }; if (fin.b) son('golpe'); } },
      pinta(x, t) {
        const q = fin ? t - fin.t : 0; (fondos.arco ??= { f: fondo(true), g: [0, 1].map((i) => gente(70, i)) }); x.fillStyle = '#17050A'; x.fillRect(0, 0, LADO, LADO); fondos.arco.g.forEach((g, i) => x.drawImage(g, 0, -Math.round((quieto() ? 0 : fin?.bien ? 5 : 1) * Math.abs(Math.sin(t / (fin?.bien ? 130 : 420) + i * 1.57))) - 2)); x.drawImage(fondos.arco.f, 0, 0);
        const vu = cla(q / 420), B = fin?.b && aPantalla(true, fin.b), dentro = fin?.bien; red(x, dentro && vu >= 1 ? { x: B[0], y: B[1], a: Math.exp(-(q - 420) / 300) * Math.cos((q - 420) / 80) } : null); palos(x, true);
        const K = arquero(t, { toca: dentro || fin?.b ? [aPantalla(true, [Math.sign(fin.b[0]) * 0.45, 0.4])[0], 84] : null, k: vu, cae: Math.max(0, q - 420), alerta: t > esp ? 0.8 : 0.3, x0: 120 }); sombra(x, K.x, 114, 15); figura(x, { ...K, ropa: 'rival', larga: true });
        const h = salto === null ? 0 : Math.max(0, 1 - ((t - salto - IDA) / IDA) ** 2), sY = 234 - h * 34; sombra(x, 120, 236, 24 - h * 8); let p = null; if (t > esp) { const v = cla((t - esp) / V); if (!fin) p = [MIX(120 + lado * 118, PX, v), MIX(120, PY, v) - Math.sin(v * Math.PI) * 58, MIX(4, 7, v)]; else if (B) p = [MIX(PX, B[0], vu), MIX(PY, B[1], vu), MIX(7, 3.6, vu)]; else p = [PX - lado * q * 0.25, PY + q * 0.16, 7]; }
        const alto = pose({ c: [0, 0.48], kR: [0.09, 0.27], kL: [-0.09, 0.3], pR: [0.08, 0.1], pL: [-0.08, 0.16], eR: [0.24, 0.72], eL: [-0.24, 0.72], mR: [0.3, 0.84], mL: [-0.3, 0.84] }); if (p && fin?.b) pelota(x, ...p, t / 60); figura(x, { x: 120, y: sY, e: 92, p: fin?.bien && q > 700 ? FESTEJA(t) : entre(pose({ c: [0, 0.45], kR: [0.1, 0.23], kL: [-0.1, 0.23] }), alto, h), ropa: d.ropa, espalda: true, n: d.n }); if (p && !fin?.b) pelota(x, ...p, t / 60);
        if (!fin && t > esp && k > 0.12) { const falta = (ideal - t) / V; if (falta > -0.12) anillo(x, PX, PY, 9 + Math.max(0, falta) * 62, salto === null ? ORO : '#FFFFFF'); }
      } };
  },
  // La jugada en el pizarrón: memoria.
  pizarra(k, z, d) {
    const F = [[52, 78], [120, 62], [188, 78], [62, 146], [120, 128], [180, 146], [120, 200]], N = k > 0.72 ? 4 : k > 0.38 ? 5 : 6, PASO = MIX(520, 700, k), sec = []; while (sec.length < N) { const c = Math.floor(z() * F.length); if (!sec.includes(c)) sec.push(c); } const ver = 500 + N * PASO + 250, L = 9000; let hecho = [], fin = null;
    const pone = (c, t) => { if (fin || t < ver || hecho.includes(c)) return; if (sec[hecho.length] !== c) { fin = { bien: false, txt: 'ERA PARA OTRO LADO', t, mal: c }; return; } hecho.push(c); son('tic'); if (hecho.length === N) fin = { bien: true, txt: '¡JUGADA APRENDIDA!', t }; };
    return { get fin() { return fin; }, toca(x, y, t) { const c = F.map(([a, b], i) => [Math.hypot(a - x, b - y), i]).sort((a, b) => a[0] - b[0])[0]; if (c[0] < 30) pone(c[1], t); }, tecla(c, t) { if (/^[1-7]$/.test(c)) pone(+c - 1, t); },
      paso(dt, t) { if (!fin && t > ver + L) fin = { bien: false, txt: 'SE TE ACABÓ EL TIEMPO', t }; },
      pinta(x, t) {
        x.fillStyle = '#6B4226'; x.fillRect(0, 0, LADO, LADO); x.fillStyle = '#1F4A38'; x.fillRect(7, 32, 226, 201); x.strokeStyle = 'rgba(255,255,255,.35)'; x.lineWidth = 2; x.strokeRect(16, 41, 208, 183); x.beginPath(); x.moveTo(16, 224 - 30); x.lineTo(224, 194); x.moveTo(74, 41); x.lineTo(74, 60); x.lineTo(166, 60); x.lineTo(166, 41); x.stroke();
        const mira = t < ver && !fin, c = mira ? sec.slice(0, Math.max(0, Math.floor((t - 500) / PASO) + 1)) : fin && !fin.bien ? sec : hecho; x.lineWidth = 3; x.strokeStyle = fin && !fin.bien ? '#FF8A73' : ORO; x.beginPath(); c.forEach((i, j) => (j ? x.lineTo(...F[i]) : x.moveTo(...F[i]))); x.stroke();
        F.forEach(([a, b], i) => { const on = c.includes(i), ult = c[c.length - 1] === i; pix(x, (q) => { q.fillStyle = on ? ORO : '#8E2433'; q.beginPath(); q.arc(a, b, ult && mira ? 16 : 14, 0, 7); q.fill(); }, OSC, [a - 20, b - 20, 40, 40]); puntea(x, String(i + 1), a - Math.round(largo(String(i + 1), 2) / 2), b - 7, 2, on ? OSC : '#FFFFFF'); });
        if (!fin) { if (mira) letra(x, 'MIRÁ', 120, 27, 21, '#FFFFFF'); else { letra(x, 'AHORA VOS', 64, 27, 21, '#FFFFFF', { max: 92 }); x.fillStyle = OSC; x.fillRect(124, 12, 102, 10); x.fillStyle = ORO; x.fillRect(125, 13, Math.round(100 * (1 - (t - ver) / L)), 8); } }
      } };
  },
  // No caerse: cada toque empuja para ese lado.
  equilibrio(k, z, d) {
    const a = MIX(6, 3.4, k), L = 5000; let o = z() < 0.5 ? -0.14 : 0.14, w = 0, viento = 0, cambia = 0, fin = null; const empuja = (l) => { if (!fin) { w += l * 1.05; son('tic'); } };
    return { get fin() { return fin; }, toca(x) { empuja(x < 120 ? -1 : 1); }, tecla(c) { if (c === 'ArrowLeft') empuja(-1); if (c === 'ArrowRight') empuja(1); },
      paso(dt, t) { if (fin) return; if (t > cambia) { viento = (z() - 0.5) * MIX(3.2, 1.9, k); cambia = t + 500 + z() * 600; } const s = dt / 1000; w += (a * o + viento) * s; w *= 1 - 0.5 * s; o += w * s; if (Math.abs(o) > 1) fin = { bien: false, txt: 'TE CAÍSTE', t, l: Math.sign(o) }; else if (t > L) fin = { bien: true, txt: '¡FIRME!', t }; },
      pinta(x, t) {
        cancha(x, t, 58, fin?.bien ? 5 : 1); if (!fin) barra(x, t / L); const q = fin && !fin.bien ? su((t - fin.t) / 320) : 0, rot = o * 0.62 + q * (fin?.l ?? 0) * 0.85, peligro = Math.abs(o) > 0.55; x.fillStyle = OSC; x.fillRect(69, 219, 102, 11); x.fillStyle = '#8A5A33'; x.fillRect(70, 220, 100, 9); x.fillStyle = '#A9744A'; x.fillRect(70, 220, 100, 3); for (const X of [84, 148]) { x.fillStyle = OSC; x.fillRect(X - 1, 229, 10, 10); x.fillStyle = '#8A5A33'; x.fillRect(X, 229, 8, 9); }
        const b = Math.cos(t / 120) * 0.02; figura(x, { x: 120, y: 219, e: 118, rot, p: fin?.bien ? FESTEJA(t) : pose({ kR: [0.02, 0.25], pR: [0.01, 0], kL: [-0.14, 0.32], pL: [-0.05, 0.22], eR: [0.24, 0.72 + b - o * 0.05], eL: [-0.24, 0.72 - b + o * 0.05], mR: [0.4, 0.76 + b - o * 0.12], mL: [-0.4, 0.76 - b + o * 0.12] }), ropa: d.ropa });
        if (!fin && peligro && !quieto()) { x.fillStyle = Math.floor(t / 90) % 2 ? '#FF8A73' : '#FFFFFF'; const s = -Math.sign(o); for (let j = 0; j < 12; j++) x.fillRect(120 + s * (104 - j * 2) - 1, 130 - j, 2, 2 * j + 2); }
      } };
  },
  // Que no se caiga la pelota.
  jueguitos(k, z, d) {
    const N = k > 0.66 ? 6 : k > 0.33 ? 8 : 10, R = MIX(27, 40, k); let X = 120, Y = 100, vx = 0, vy = -190, n = 0, fin = null, px = 112, pie = -999;
    const pega = (dx, t) => { n++; pie = t; vy = -(300 + 40 * z()); vx = cla(-dx * 3.2 + (z() - 0.5) * 110, -95, 95); son('golpe'); if (n >= N) fin = { bien: true, txt: `¡${N} SIN QUE SE CAIGA!`, t }; };
    return { get fin() { return fin; }, toca(x, y, t) { if (fin || t - pie < 160) return; if (Math.hypot(x - X, y - Y) < R && Y > 112) pega(x - X, t); }, tecla(c, t) { if (!fin && t - pie > 160 && c === ' ' && Y > 158) pega((z() - 0.5) * 10, t); },
      paso(dt, t) { if (fin && !fin.bien) return; const s = dt / 1000; vy += (330 + n * 14) * s * (fin ? 0.6 : 1); X += vx * s; Y += vy * s; if (X < 14 || X > 226) { vx = -vx; X = cla(X, 14, 226); } if (Y > 224) { if (fin) { Y = 224; vy = -Math.abs(vy) * 0.5; } else { Y = 224; fin = { bien: false, txt: `LLEGASTE A ${n}`, t }; } } px += (X - 12 - px) * Math.min(1, s * 7); },
      pinta(x, t) {
        cancha(x, t, 58, fin?.bien ? 5 : 1); letra(x, `${n} / ${N}`, 196, 36, 27, ORO, { max: 76 }); const g = 1 - cla((t - pie) / 260); sombra(x, px, 232, 24); sombra(x, X, 234, 9); figura(x, { x: px, y: 232, e: 100, p: fin?.bien ? FESTEJA(t) : fin ? LAMENTA : entre(pose({ c: [0, 0.47], eR: [0.24, 0.62], eL: [-0.24, 0.62], mR: [0.33, 0.56], mL: [-0.33, 0.56] }), pose({ kR: [0.12, 0.34], pR: [0.16, 0.2], eR: [0.26, 0.66], eL: [-0.26, 0.68], mR: [0.36, 0.64], mL: [-0.36, 0.7] }), g), ropa: d.ropa }); pelota(x, X, Y, 9, (X + Y) / 18); if (!fin && vy > 0 && Y > 112) anillo(x, X, Y, 15);
      } };
  },
  // Carrera mano a mano: alternar los dos lados.
  sprint(k, z, d) {
    const VR = MIX(36, 27, k), META = 150; let yo = 0, el2 = 6, v = 0, ult = 0, fin = null, zan = 0, av = 0;
    const pisa = (l, t) => { if (fin) return; if (l === ult) { v *= 0.72; return; } ult = l; v += 13; son('tic'); };
    return { get fin() { return fin; }, toca(x, y, t, raton) { pisa(raton ? -ult || 1 : x < 120 ? -1 : 1, t); }, tecla(c, t) { if (c === 'ArrowLeft') pisa(-1, t); if (c === 'ArrowRight') pisa(1, t); },
      paso(dt, t) { const s = dt / 1000; if (fin) { av += s * 20; return; } v *= Math.exp(-2.2 * s); yo += v * s; zan += v * s * 0.34; av += v * s; el2 += VR * cla(t / 700, 0.3, 1) * s; if (yo >= META || el2 >= META) fin = { bien: yo >= el2, txt: yo >= el2 ? '¡LLEGASTE PRIMERO!' : 'NO LLEGASTE', t }; },
      pinta(x, t) {
        cancha(x, t, 62, fin?.bien ? 5 : 1); for (let i = 0; i < 7; i++) { const q = ((i / 7 + av / 60) % 1) ** 2, y = 78 + q * 162; x.fillStyle = 'rgba(255,255,255,.3)'; x.fillRect(0, y, LADO, 1 + q * 4); } x.fillStyle = OSC; x.fillRect(19, 8, 202, 10); x.fillStyle = '#5A1420'; x.fillRect(20, 9, 200, 8); x.fillStyle = '#FFFFFF'; x.fillRect(20 + Math.round(196 * cla(el2 / META)), 9, 4, 8); x.fillStyle = ORO; x.fillRect(20 + Math.round(196 * cla(yo / META)), 9, 4, 8);
        const dif = cla((el2 - yo) / 26, -1, 1), ry = 208 - dif * 44, re = 80 - dif * 20, R = () => { sombra(x, 164 - dif * 6, ry, re * 0.28); figura(x, { x: 164 - dif * 6, y: ry, e: re, p: fin ? (fin.bien ? LAMENTA : FESTEJA(t)) : corre(t / 85, true), ropa: d.riv, espalda: true }); }, Y = () => { sombra(x, 82, 220, 23); figura(x, { x: 82, y: 220, e: 86, p: fin ? (fin.bien ? FESTEJA(t) : LAMENTA) : corre(zan, true), ropa: d.ropa, espalda: true, n: d.n }); }; if (ry < 220) { R(); Y(); } else { Y(); R(); }
        if (!fin) for (const l of [-1, 1]) { const X = 120 + l * 104, on = ult !== l; x.fillStyle = on ? ORO : 'rgba(255,255,255,.35)'; for (let j = 0; j < 9; j++) x.fillRect(X + l * (9 - j * 2), 226 - j, 2, 2 * j + 2); }
      } };
  },
};

// ---------- El remate y la atajada: los mismos del juego Copa Argentina ----------
const nivel = (k) => (k > 0.68 ? 'facil' : k > 0.42 ? 'normal' : k > 0.2 ? 'semi' : 'final');
function penal(mio, k, s, d) {
  const nv = nivel(k), e = { b: s, l: [], v: [] }, V = pantalla(), tiro = mio ? null : tiroRival(e, nv), T = () => (mio ? jug.T : tiro.T), CAR = mio ? 320 : 800, EN = [106, 124];
  let est = 'listo', t0 = 0, vt = 0, jug = null, trazo = null, K0 = 0, mira = null, g = [...QUIETAS], meta = [...QUIETAS], vx = 0, dedo = null, mostrar = true, fin = null, ahora = 0; const teclas = new Set(), FL = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }, lleva = (u, v) => { meta = [cla(u, -1, 1), cla(v, 0.08, 1)]; };
  const patea = (q) => { if (!q) { est = 'listo'; trazo = null; d.avisa('Muy corto: deslizá desde la pelota hasta el arco.'); return; } mostrar = false; jug = patear(e, q, K0, nv, 0.72); est = 'corre'; t0 = ahora; }, larga = () => { if (est === 'listo') { est = 'corre'; t0 = ahora; mostrar = false; } };
  const ver = d.escudo;
  return { c: V.c, solo: true, get fin() { return fin; },
    baja(x, y, t, ev) { ahora = t; if (fin) return; if (mio) { if (est === 'listo') { est = 'traza'; mostrar = false; mira = null; trazo = [[x, y, t]]; } return; } if (ev.pointerType === 'mouse') lleva(...alArco(false, x, y)); else dedo = { x, y, m: [...meta] }; larga(); },
    mueve(x, y, t, ev) { if (mio) { if (est === 'traza') { const u = trazo[trazo.length - 1]; if (Math.hypot(x - u[0], y - u[1]) > 1) trazo.push([x, y, t]); } return; } if (ev.pointerType === 'mouse') lleva(...alArco(false, x, y)); else if (dedo) lleva(dedo.m[0] + ((x - dedo.x) * 1.7) / EN[0], dedo.m[1] - ((y - dedo.y) * 1.7) / EN[1]); },
    sube(t) { ahora = t; if (mio && est === 'traza') patea(leer(trazo)); dedo = null; },
    tecla(c, t) { ahora = t; const f = FL[c]; if (f) { if (!mio) teclas.add(c); else { mostrar = false; mira ??= [0.5, 0.4]; mira = [cla(mira[0] + f[0] * 0.1, -1, 1), cla(mira[1] + f[1] * 0.12, 0.06, 1)]; } } else if (c === ' ') { if (!mio) larga(); else if (est === 'listo') { mostrar = false; mira ??= [0.5, 0.4]; est = 'carga'; t0 = t; } } },
    suelta(c, t) { ahora = t; teclas.delete(c); if (est === 'carga' && c === ' ') patea({ b: mira, f: Math.min(1, (t - t0) / 800), comba: 0 }); },
    cuadro(dt, t) {
      ahora = t; const quieta = ['listo', 'traza', 'carga'].includes(est); if (mio && quieta) K0 = pasea(t, 1); let q = 0, va = null, dd = 0, f = null; const guia = mostrar && est === 'listo' ? (t % 2000) / 2000 : null;
      if (est === 'corre') { q = Math.min(1, (t - t0) / CAR); if (q >= 1) { est = 'vuela'; vt = 0; son('golpe'); } } else if (est === 'vuela') { const u = vt / T(), lenta = !quieto() && u > 0.72 && (mio ? jug.justo : aGuante(tiro.b, g) < 26); vt += dt * (lenta ? 0.42 : 1); }
      if (!mio && est !== 'fin') { for (const c of teclas) lleva(meta[0] + (FL[c][0] * dt) / 260, meta[1] + (FL[c][1] * dt) / 290); const M = guia !== null && !dedo ? [0.42 * Math.sin(guia * Math.PI * 2), 0.45 + 0.1 * Math.sin(guia * Math.PI * 4)] : meta, z = 1 - Math.exp(-dt / (guia !== null ? 90 : 22)), de = g[0]; g = g.map((a, i) => a + (M[i] - a) * z); vx += ((dt ? ((g[0] - de) * 106000) / dt : 0) - vx) * 0.25; }
      if (est === 'vuela') { q = 1; va = Math.min(1, vt / T()); dd = Math.max(1, vt); if (va >= 1) { jug ??= atajar(tiro, g, nv, 0.2, vx); est = 'fin'; t0 = t; const bien = (jug.r === 'gol') === mio; fin = { bien, t, mudo: 1, nota: jug.porque }; } }
      if (est === 'fin') { q = 1; va = 1; f = t - t0; dd = T() + f; } const r = est === 'fin' ? jug.r : null; let toca = null, kA = 0, cae = 0; if (mio && va !== null) { const sa = Math.min(190, T() * 0.34); if (dd > sa) { toca = aPantalla(true, jug.k); kA = Math.min(1, (dd - sa) / (T() - sa)); cae = Math.max(0, dd - T()); } } const J = mio ? jug : tiro;
      V.pinta({ mio, t, riv: d.riv, ropa: d.ropa, n: mio ? d.n : 0, zurdo: mio && d.zurdo, im: ver(), k: q, va, d: dd, fin: f, b: J?.b, comba: J?.comba, r, toca, kA, cae, alerta: est === 'corre' ? q : va !== null ? 1 : 0.4, x0: aPantalla(true, [K0, 0])[0], pasea: mio && quieta, g: aPantalla(false, g), vx, marca: 0, roza: jug?.roza ?? 0, alta: tiro?.como === 'picada' ? 1 : 0, sub: r && jug.sub, amaga: est === 'traza' || est === 'carga', trazo: est === 'traza' || est === 'corre' ? trazo : null, mira: quieta ? mira : null, carga: est === 'carga' ? Math.min(1, (t - t0) / 800) : 0, guia, papeles: null, calma: quieto(), cartel: r && (jug.roza ? '¡LA SACASTE!' : { gol: mio ? '¡GOL!' : 'GOL', ataja: mio ? 'LO ATAJÓ' : '¡ATAJADO!', palo: 'AL PALO', fuera: 'AFUERA' }[r]) });
    } };
}

// ---------- En la pantalla ----------
// o: { juego, k, s (semilla), club, rival, n (dorsal), zurdo }. listo(bien) se llama una sola vez, cuando ya se vio cómo terminó.
export function minijuego(o, listo) {
  let s = o.s | 0; const z = () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const dice = el('p', { class: 'mini-d', role: 'status' }, COMO[o.juego]), ropa = ropaDe(o.club), RIV = Object.keys(ROPA).filter((r) => !['lanus', 'rival', ropa].includes(r) && !r.startsWith('c-')), riv = o.rival && ROPA[o.rival] ? o.rival : o.juego === 'pizarra' ? 'neutra' : RIV[Math.floor(z() * RIV.length)]; let im = null; const esc = new Image(); esc.onload = () => { const x = lienzo(34); x.imageSmoothingQuality = 'high'; const f = Math.min(30 / esc.width, 30 / esc.height); x.drawImage(esc, 17 - (esc.width * f) / 2, 17 - (esc.height * f) / 2, esc.width * f, esc.height * f); im = x.canvas; }; esc.src = o.escudo;
  const d = { n: o.n, zurdo: o.zurdo, ropa, riv, avisa: (t) => poner(dice, t), escudo: () => im }, pen = o.juego === 'tiro' || o.juego === 'atajar', J = pen ? penal(o.juego === 'tiro', o.k, o.s, d) : JUEGOS[o.juego](o.k, z, d), cv = pen ? J.c : hoja('td-vista'), X = pen ? null : agranda(cv), x = pen ? null : lienzo(LADO);
  const c = el('div', { class: 'td-campo', tabindex: 0, role: 'application', 'aria-label': `${NOMBRES[o.juego]}. ${COMO[o.juego]} Con el teclado: flechas y barra espaciadora${o.juego === 'pizarra' ? ', o los números del 1 al 7' : ''}.` }, cv);
  let est = pen ? 'juega' : 'espera', t0 = 0, antes = 0, ya = false, sono = false; const anda = () => performance.now(), rel = () => anda() - t0, punto = (ev) => { const r = c.getBoundingClientRect(); return [((ev.clientX - r.left) / r.width) * LADO, ((ev.clientY - r.top) / r.height) * LADO]; };
  const cierra = () => { if (ya) return; ya = true; listo(J.fin.bien); }, arranca = () => { est = 'juega'; t0 = antes = anda(); son('da'); }, apura = () => { if (!J.fin) return false; if (rel() - J.fin.t > 500) cierra(); return true; };
  c.addEventListener('pointerdown', (ev) => { ev.preventDefault(); c.focus({ preventScroll: true }); if (est === 'carga' || apura()) return; if (est === 'espera') { arranca(); return; } try { c.setPointerCapture(ev.pointerId); } catch { /* puntero simulado */ } const p = punto(ev); if (pen) J.baja(...p, rel(), ev); else J.toca(...p, rel(), ev.pointerType === 'mouse'); });
  c.addEventListener('pointermove', (ev) => { if (pen && est === 'juega') J.mueve(...punto(ev), rel(), ev); }); for (const q of ['pointerup', 'pointercancel']) c.addEventListener(q, () => { if (pen && est === 'juega') J.sube(rel()); }); c.addEventListener('contextmenu', (ev) => ev.preventDefault());
  c.addEventListener('keydown', (ev) => { const k = ev.key === 'Enter' ? ' ' : ev.key; if (!/^( |Arrow.+|[1-7])$/.test(k)) return; ev.preventDefault(); const rep = ev.repeat && !(k.startsWith('Arrow') && ['tiro', 'atajar', 'pase'].includes(o.juego)); if (rep || est === 'carga' || (k === ' ' && apura())) return; if (est === 'espera') { arranca(); return; } if (J.fin) return; if (pen) J.tecla(k, rel()); else if (J.tecla && (k !== ' ' || ['pase', 'jueguitos'].includes(o.juego))) J.tecla(k, rel()); else if (k === ' ') J.toca(120, 120, rel()); });
  c.addEventListener('keyup', (ev) => { if (pen) J.suelta(ev.key === 'Enter' ? ' ' : ev.key, rel()); });
  const cuadro = () => {
    if (!c.isConnected) return; requestAnimationFrame(cuadro); const t = anda(); if (document.hidden || !c.clientWidth) { t0 += t - antes; antes = t; return; } const dt = Math.max(0, Math.min(50, t - antes)); if (t - antes > 50 && est === 'juega') t0 += t - antes - 50; antes = t; // si se traba o cambia de ventana, el juego espera
    const u = est === 'espera' ? 0 : t - t0;
    if (pen) J.cuadro(dt, u); else { if (est === 'juega') J.paso(dt, u); x.setTransform(1, 0, 0, 1, 0, 0); J.pinta(x, u); if (est === 'espera') { x.fillStyle = 'rgba(23,5,10,.55)'; x.fillRect(0, 92, LADO, 56); letra(x, 'TOCÁ PARA EMPEZAR', 120, 130, 28, '#FFFFFF', { max: 210 }); } if (J.fin && u - J.fin.t > 120) { x.fillStyle = 'rgba(23,5,10,.72)'; x.fillRect(0, 2, LADO, 42); letra(x, J.fin.txt, 120, 35 - Math.round((1 - sale((u - J.fin.t - 120) / 180)) * 12), 30, J.fin.bien ? ORO : '#FFFFFF', { max: 224 }); } X.drawImage(x.canvas, 0, 0, LADO * 4, LADO * 4); }
    if (J.fin && !sono) { sono = true; son(J.fin.bien ? 'bien' : 'mal'); if (J.fin.nota) d.avisa(J.fin.nota); } if (J.fin && u - J.fin.t > (quieto() ? 1300 : 1900)) cierra();
  };
  Promise.race([letras(), new Promise((ok) => setTimeout(ok, 1200))]).then(() => { t0 = antes = anda(); requestAnimationFrame(cuadro); });
  return { c, dice };
}
