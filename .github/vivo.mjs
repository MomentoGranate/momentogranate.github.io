// Partidos en vivo: resultados de la liga y, cuando juega Lanús, goles, cambios, formaciones y estadísticas de cada jugador.
// Lo prende tarea.sh junto con las noticias. Los datos son de BSD (sports.bzzoiro.com); la clave llega en BSD_CLAVE y nunca se escribe en ningún archivo.
// Deja todo en la rama "vivo", que siempre tiene un solo commit:
//   vivo.json      lo último, con todos los resultados del año. GitHub lo guarda hasta 5 minutos, por eso durante los partidos
//   v/<turno>.json una lectura nueva cada 30 segundos. turno = segundos desde 1970 / 30. Como el nombre es nuevo, llega al instante.
//   partidos.json  los partidos de Lanús terminados, hasta que se cargan en la base.
//   avisos.json    qué avisos ya se mandaron al celular, para no repetirlos (ver avisos.mjs).
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { claves, nuevos, mandar } from './avisos.mjs';

const API = 'https://sports.bzzoiro.com/api/v2', CLAVE = process.env.BSD_CLAVE ?? '', TURNO = 30e3, MIN = 6e4;
const LIGA = 85, COPAS = { 85: '', 32: 'Copa Libertadores', 33: 'Copa Sudamericana', 114: 'Copa Argentina' };
const llano = (s) => String(s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const CLUBES = [['lanus', /^(ca |club atletico |atletico )?lanus$/], ['estudiantes-rio-cuarto', /rio cuarto/], ['independiente-rivadavia-mendoza', /rivadavia/], ['gimnasia-y-esgrima-mendoza', /gimnasia.*mendoza/], ['gimnasia-y-esgrima-la-plata', /^gimnasia/], ['estudiantes-la-plata', /^estudiantes/], ['independiente', /^(ca )?independiente$/], ['argentinos-juniors', /argentinos/], ['boca-juniors', /boca/], ['river-plate', /river/], ['racing-club', /^racing/], ['san-lorenzo', /san lorenzo/], ['newells-old-boys', /newell/], ['rosario-central', /rosario/], ['barracas-central', /barracas/], ['central-cordoba-santiago-del-estero', /central cordoba/], ['talleres-cordoba', /talleres/], ['belgrano-cordoba', /belgrano/], ['instituto-cordoba', /instituto/], ['union-santa-fe', /union/], ['defensa-y-justicia', /defensa/], ['platense', /platense/], ['huracan', /huracan/], ['banfield', /banfield/], ['deportivo-riestra', /riestra/], ['sarmiento', /^(ca |club atletico )?sarmiento( de junin| junin)?$/], ['atletico-tucuman', /tucuman/], ['velez-sarsfield', /velez/], ['tigre', /^(ca )?tigre/], ['aldosivi', /aldosivi/], ['godoy-cruz', /godoy/], ['deportivo-madryn', /madryn/]];
export const club = (t) => CLUBES.find((c) => c[1].test(llano(t)))?.[0] ?? '';
const esLanus = (t) => CLUBES[0][1].test(llano(t));

// ---------- Cómo se guarda cada cosa ----------
// Por jugador, en el mismo orden que la tabla estadisticas_jugador de la base (app/sumar.js lo usa tal cual).
const JUG = ['rating', 'total_shots', 'shots_on_target', 'expected_goals', 'total_contest', 'won_contest', 'touches', 'total_pass', 'accurate_pass', 'key_pass', 'total_cross', 'accurate_cross', 'total_long_balls', 'accurate_long_balls', 'possession_lost', 'total_tackle', 'interception', 'total_clearance', 'outfielder_block', 'challenge_lost', (q) => q.duel_won + q.duel_lost, 'duel_won', (q) => q.aerial_won + q.aerial_lost, 'aerial_won', 'fouls', 'was_fouled', 'total_offside', 'saves', 'goals_prevented'];
const EQ = ['ball_possession', 'total_shots', 'shots_on_target', 'corner_kicks', 'fouls', 'offsides', 'yellow_cards', 'red_cards', 'expected_goals', 'big_chances', 'shots_inside_box', 'hit_woodwork', 'passes', 'pass_accuracy_pct', 'total_tackles', 'goalkeeper_saves']; // el mismo orden que estadisticas_partido en la base
const red = (x) => (x === null || x === undefined ? null : Math.round(x * 100) / 100), reloj = (i) => (i.added_time && i.added_time < 20 ? `${i.minute}+${i.added_time}` : String(i.minute));
export const fase = (e) => (e.status === 'finished' ? 'fin' : ['postponed', 'canceled', 'cancelled', 'abandoned', 'suspended', 'interrupted'].includes(e.status) ? 'parado' : e.status === 'notstarted' ? 'antes' : 'juego');
// Un partido de Lanús. En las listas, el primer dato es 0 si es de Lanús y 1 si es del rival.
export function compacto(e, { ln, st, inc, ps } = {}) {
  const lo = esLanus(e.home_team), yo = lo ? 'home' : 'away', el = lo ? 'away' : 'home', q = (i) => (i.is_home === lo ? 0 : 1), l = [...(inc?.incidents ?? [])].reverse();
  // A veces la formación llega sin los números de los jugadores: se les pone uno propio y lo demás se busca por inicial y apellido.
  const gente = [yo, el].map((k) => [...(ln?.lineups?.[k]?.players ?? []), ...(ln?.lineups?.[k]?.substitutes ?? [])].map((x, n) => ({ ...x, id: x.id ?? -1 - n, ini: llano(x.name)[0], ap: llano(x.name).split(' ').at(-1) })));
  const id = (e, n, nom) => { if (!nom) return n ?? 0; const g = gente[e]; if (n && g.some((x) => x.id === n)) return n; const c = g.filter((x) => x.ap === llano(nom).split(' ').at(-1) && x.ini === llano(nom)[0]); return c.length === 1 ? c[0].id : n ?? 0; };
  const goles = l.filter((i) => i.type === 'goal').map((i) => { const e = q(i), contra = i.goal_type === 'ownGoal'; return [e, reloj(i), id(contra ? 1 - e : e, i.player_id, i.player), i.player ?? '', contra ? 2 : i.goal_type === 'penalty' ? 1 : 0, id(e, i.assist_id, i.assist), i.assist ?? '']; });
  const suple = Boolean(e.extra_time_score) || /^(ET|PEN)/.test(e.period ?? ''), cu = (x) => goles.filter((g) => g[0] === x).length, pen = e.penalty_shootout;
  const plantel = (k) => { const t = ln?.lineups?.[k]; return t?.players?.length ? { esq: t.formation ?? '', j: gente[k === yo ? 0 : 1].map((x, n) => [x, n < t.players.length ? 1 : 0]).map(([x, tit]) => [x.id, x.name, +x.jersey_number || 0, tit, x.captain ? 1 : 0, x.position ?? '']) } : null; };
  const est = st?.stats, num = {}; for (const x of ps?.player_stats ?? []) num[x.player_id] = x.team_id === e[`${yo}_team_id`] ? [x.minutes_played ?? 0, ...JUG.map((c) => red(typeof c === 'function' ? c(x) : x[c]))] : [x.minutes_played ?? 0, red(x.rating)];
  return { id: e.id, cuando: e.event_date, liga: e.league_id, copa: COPAS[e.league_id] ?? '', ronda: e.stage ?? '', nro: e.round_number ?? null, lo: lo ? 1 : 0, neutral: e.is_neutral_ground ? 1 : 0, rival: e[`${el}_team`], club: [85, 114].includes(e.league_id) ? club(e[`${el}_team`]) : '', fase: fase(e), per: e.period ?? '', min: e.current_minute ?? null, t0: e.period_started_at ?? null,
    gl: suple ? cu(0) : e[`${yo}_score`], gr: suple ? cu(1) : e[`${el}_score`], alargue: suple ? 1 : 0, pen: pen ? [pen[yo], pen[el]] : null, dt: e[`${yo}_coach`]?.name ?? '', dtr: e[`${el}_coach`]?.name ?? '', conf: ln?.lineup_status === 'confirmed' ? 1 : 0, eq: [plantel(yo), plantel(el)],
    goles, tarj: l.filter((i) => i.type === 'card').map((i) => [q(i), reloj(i), id(q(i), i.player_id, i.player), i.player ?? '', /yellow.*red|second/i.test(i.card_type) ? 2 : /red/i.test(i.card_type) ? 1 : 0]),
    cambios: l.filter((i) => i.type === 'substitution').map((i) => [q(i), reloj(i), id(q(i), i.player_in_id, i.player_in), i.player_in ?? '', id(q(i), i.player_out_id, i.player_out), i.player_out ?? '']), fallo: l.filter((i) => i.type === 'penalty_missed').map((i) => [q(i), reloj(i), id(q(i), i.player_id, i.player), i.player ?? '', i.reason === 'saved' ? 'atajado' : 'errado']),
    est: est ? EQ.flatMap((k) => [red(est[yo]?.[k]), red(est[el]?.[k])]) : null, num };
}
// Un partido de la liga: [goles local, goles visitante, 1 terminado o 0 en juego, minuto, período]
export const deLiga = (e) => { const a = club(e.home_team), b = club(e.away_team), f = fase(e); return a && b && (f === 'juego' || f === 'fin') && e.home_score !== null && e.away_score !== null && !/round-of|final/.test(e.stage ?? '') ? [`${+e.event_date.slice(5, 7) < 7 ? 'A' : 'C'}|${a}|${b}`, [e.home_score, e.away_score, f === 'fin' ? 1 : 0, e.current_minute ?? null, e.period ?? '']] : null; };

// ---------- Pedir ----------
let pedidos = 0;
const pedir = async (r) => { pedidos++; const x = await fetch(API + r, { headers: { Authorization: `Token ${CLAVE}` }, signal: AbortSignal.timeout(12000) }); if (!x.ok) throw Object.assign(new Error(`BSD respondió ${x.status} a ${r.split('?')[0]}`), { codigo: x.status }); return x.json(); };
const dia = (n) => new Date(Date.now() + n * 864e5).toISOString().slice(0, 10);
const lista = async (q) => { const l = []; for (let o = 0; o < 1000; o += 200) { const j = await pedir(`/events/?${q}&limit=200&offset=${o}`); l.push(...(j.results ?? [])); if (!j.next) break; } return l; };

// La transmisión del canal: la dirección /live lleva al video que está al aire, y si no hay ninguno, al canal.
const transmision = async () => { const r = await fetch('https://www.youtube.com/@momentogranate/live', { headers: { 'user-agent': 'MomentoGranateNoticias/1.0', 'accept-language': 'en' }, signal: AbortSignal.timeout(15000) }); if (!r.ok) throw new Error(`YouTube respondió ${r.status}`); const h = await r.text(), id = aire(h); return id && { id, t: titulo(h) }; };
export const aire = (h) => (/"isLiveNow":true/.test(h) && h.match(/<link rel="canonical" href="https:\/\/www\.youtube\.com\/watch\?v=([\w-]{11})">/)?.[1]) || null;

export const titulo = (h) => { const S = { amp: '&', quot: '"', '#39': "'", lt: '<', gt: '>' }; return (h.match(/<meta name="title" content="([^"]*)"/)?.[1] ?? '').replace(/&(amp|quot|#39|lt|gt);/g, (_, x) => S[x]); };

// El próximo partido de Lanús, desde siete días antes: día y hora, árbitro, los últimos cinco del rival y su última formación.
// Hasta que se confirman los horarios, BSD pone a todos los de la fecha el mismo: por eso la hora vale recién cuando hay tres distintas.
const mas = (f, n) => new Date(f + n * 864e5).toISOString().slice(0, 10);
export async function elQueViene(ahora = Date.now()) {
  const e = (await lista(`team_name=Lanus&date_from=${mas(ahora, 0)}&date_to=${mas(ahora, 8)}`)).filter((x) => x.league_id in COPAS && (esLanus(x.home_team) || esLanus(x.away_team)) && fase(x) === 'antes').sort((a, b) => a.event_date.localeCompare(b.event_date))[0]; if (!e) return null;
  const t = Date.parse(e.event_date), lo = esLanus(e.home_team), riv = lo ? 'away' : 'home', id = e[`${riv}_team_id`], c = e[`${riv}_team`];
  const horas = new Set((await lista(`league_id=${e.league_id}&date_from=${mas(t, -4)}&date_to=${mas(t, 4)}`)).map((x) => x.event_date)), arg = (x) => new Date(Date.parse(x) - 3 * 36e5).toISOString().slice(0, 10);
  const u = (await lista(`team_id=${id}&date_from=${mas(ahora, -120)}&date_to=${mas(ahora, 0)}`)).filter((x) => fase(x) === 'fin').sort((a, b) => b.event_date.localeCompare(a.event_date)), suyo = (x) => x.home_team_id === id;
  const px = { id: e.id, cuando: e.event_date, hora: horas.size > 2 ? 1 : 0, liga: e.league_id, copa: COPAS[e.league_id], ronda: e.stage ?? '', lo: lo ? 1 : 0, neutral: e.is_neutral_ground ? 1 : 0, rival: c, club: [85, 114].includes(e.league_id) ? club(c) : '', arb: '', once: null,
    ult: u.slice(0, 5).map((x) => { const o = suyo(x) ? x.away_team : x.home_team; return [arg(x.event_date), o, club(o), suyo(x) ? x.home_score : x.away_score, suyo(x) ? x.away_score : x.home_score, suyo(x) ? 1 : 0]; }) };
  if (e.referee_id) try { px.arb = (await pedir(`/referees/${e.referee_id}/`)).name ?? ''; } catch { /* queda sin árbitro */ }
  if (u[0]) try { const x = await pedir(`/events/${u[0].id}/lineups/`), l = x.lineups?.[suyo(u[0]) ? 'home' : 'away']; if (x.lineup_status === 'confirmed' && l?.players?.length === 11) px.once = [l.formation ?? '', l.players.map((y) => [+y.jersey_number || 0, y.name]), px.ult[0][0], px.ult[0][1]]; } catch { /* queda sin formación */ }
  return px;
}

// ---------- La vuelta ----------
// E guarda lo último de cada cosa y cuándo se pidió. Si un pedido falla, queda lo anterior y se reintenta a la vuelta siguiente.
export async function vuelta(E, ahora = Date.now()) {
  const toca = (k, cada) => ahora - (E.t[k] ?? -Infinity) >= cada - 2000, hacer = async (k, cada, f) => { if (!toca(k, cada)) return; try { await f(); E.t[k] = ahora; } catch (e) { console.log(e.message); if ([401, 403, 429].includes(e.codigo)) throw e; } };
  const jugando = (e) => fase(e) === 'juego' || (fase(e) === 'antes' && Date.parse(e.event_date) - 5 * MIN <= ahora && ahora < Date.parse(e.event_date) + 180 * MIN), suma = (l) => { for (const e of l) { const x = deLiga(e); if (x) E.liga[x[0]] = x[1]; } };
  await hacer('anio', 360 * MIN, async () => { const a = dia(0).slice(0, 4); if (E.anio !== a) { E.anio = a; E.liga = {}; } if (dia(0) >= `${a}-01-20`) suma(await lista(`league_id=${LIGA}&date_from=${a}-01-20&date_to=${dia(1)}`)); });
  await hacer('hoy', E.hoy.some(jugando) ? MIN : 10 * MIN, async () => { E.hoy = await lista(`league_id=${LIGA}&date_from=${dia(-1)}&date_to=${dia(1)}`); suma(E.hoy); });
  await hacer('lanus', 10 * MIN, async () => { const l = (await lista(`team_name=Lanus&date_from=${dia(-1)}&date_to=${dia(1)}`)).filter((e) => (E.prueba ? true : e.league_id in COPAS) && (esLanus(e.home_team) || esLanus(e.away_team))).sort((a, b) => Math.abs(Date.parse(a.event_date) - ahora) - Math.abs(Date.parse(b.event_date) - ahora)); if (l[0]?.id !== E.ev?.id) Object.assign(E, { ev: l[0] ?? null, ln: null, st: null, inc: null, ps: null, fin: 0, tv: null }); });
  await hacer('px', 60 * MIN, async () => { E.px = await elQueViene(ahora); });
  const e = E.ev; let cerca = false;
  if (e) {
    const falta = Date.parse(e.event_date) - ahora, antes = fase(e) === 'antes'; cerca = antes ? falta < 80 * MIN && falta > -180 * MIN : fase(e) === 'juego' || (fase(e) === 'fin' && E.fin < 3);
    if (cerca) {
      const ya = fase(e) === 'fin' ? [0, 10 * MIN, 60 * MIN][E.fin] : antes ? MIN : TURNO, r = `/events/${e.id}`;
      if (fase(e) !== 'fin' || ahora - (E.termino ?? 0) >= ya) {
        await hacer('ev', ya && TURNO, async () => { const x = await pedir(`${r}/`); if (fase(x) === 'fin' && fase(E.ev) !== 'fin') { E.termino = ahora; E.t.ln = E.t.ps = E.t.st = E.t.inc = -Infinity; } E.ev = x; const l = deLiga(x); if (l && x.league_id === LIGA) E.liga[l[0]] = l[1]; });
        const f = fase(E.ev), todo = f === 'fin';
        await Promise.all([hacer('ln', todo ? 0 : E.ln?.lineup_status === 'confirmed' ? 5 * MIN : MIN, async () => { E.ln = await pedir(`${r}/lineups/`); }), f !== 'antes' && hacer('st', 0, async () => { E.st = await pedir(`${r}/stats/`); }), f !== 'antes' && hacer('inc', 0, async () => { E.inc = await pedir(`${r}/incidents/`); }), f !== 'antes' && hacer('ps', todo ? 0 : MIN, async () => { E.ps = await pedir(`${r}/player-stats/`); })]);
        if (E.arb?.[0] !== e.id && e.referee_id) try { E.arb = [e.id, (await pedir(`/referees/${e.referee_id}/`)).name]; } catch { /* se prueba en la próxima */ }
        E.p = { ...compacto(E.ev, E), arb: E.arb?.[0] === e.id ? E.arb[1] : '' };
        if (todo) { E.fin++; E.partidos = [...E.partidos.filter((x) => x.id !== E.p.id), E.p].slice(-12); }
      }
    }
  }
  // Desde 80 minutos antes hasta que pasan 5 horas del comienzo. Cuando se corta, queda el video para verlo después.
  // El canal se mira siempre, cada 3 minutos, para avisar cuando arranca un programa.
  const conPartido = e && (cerca || (fase(E.ev) === 'fin' && ahora - Date.parse(E.ev.event_date) < 300 * MIN));
  await hacer('tv', (conPartido ? 2 : 3) * MIN, async () => { E.aire = await transmision(); if (conPartido) E.tv = E.aire ? [E.aire.id, 1] : E.tv ? [E.tv[0], 0] : null; });
  if (E.p) E.p.tv = E.tv ?? null;
  const viva = e && (cerca || (fase(E.ev) === 'fin' && ahora - Date.parse(E.ev.event_date) < 6 * 60 * MIN)), rapido = cerca && fase(E.ev) !== 'fin' ? 1 : E.hoy.some(jugando) ? 1 : 0;
  const hoy = Object.fromEntries(E.hoy.map(deLiga).filter(Boolean).map(([k]) => [k, E.liga[k]]));
  return { rapido, todo: { al: ahora, rapido, px: E.px ?? null, liga: E.liga, p: viva ? E.p ?? null : null }, turno: { al: ahora, rapido, liga: hoy, p: viva ? E.p ?? null : null } };
}
export const vacio = () => ({ t: {}, liga: {}, hoy: [], ev: null, partidos: [], fin: 0 });

// ---------- Subir ----------
function repositorio(dir) {
  const git = (...a) => execFileSync('git', a, { cwd: dir, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim(); let partidos = [], av = {}, primera = true;
  git('checkout', '-q', '--orphan', `vivo-${Date.now()}`); try { git('rm', '-rfq', '.'); } catch { /* ya estaba vacía */ }
  try { git('fetch', '-q', 'origin', 'vivo'); partidos = JSON.parse(git('show', 'FETCH_HEAD:partidos.json')); av = JSON.parse(git('show', 'FETCH_HEAD:avisos.json')); } catch { /* la rama todavía no existe */ }
  return { partidos, av, subir(archivos) { for (const [n, x] of Object.entries(archivos)) { const a = path.join(dir, n); fs.mkdirSync(path.dirname(a), { recursive: true }); fs.writeFileSync(a, JSON.stringify(x)); } const v = path.join(dir, 'v'); if (fs.existsSync(v)) for (const f of fs.readdirSync(v).sort().slice(0, -20)) fs.rmSync(path.join(v, f)); git('add', '-A'); git('commit', '-q', '--allow-empty', ...(primera ? [] : ['--amend']), '-m', 'En vivo'); primera = false; git('push', '-qf', 'origin', 'HEAD:refs/heads/vivo'); } };
}
async function prender(dir) {
  if (!CLAVE) { console.log('En vivo: falta la clave (BSD_CLAVE). Sigue solo con las noticias.'); return; }
  const E = vacio(), R = repositorio(dir), tope = Date.now() + (+process.env.DURA || 19800) * 1000; E.partidos = R.partidos; let K = null; const av = R.av; try { K = claves(process.env.AVISOS_CLAVE); console.log(K ? `Avisos: clave lista (${K.pub.slice(0, 8)})` : 'Avisos: sin clave'); } catch { console.log('Avisos: la clave no sirve'); } delete process.env.AVISOS_CLAVE; let antes = '', ultimo = 0;
  while (Date.now() < tope) {
    let espera = MIN;
    try {
      const { rapido, todo, turno } = await vuelta(E), cola = K ? nuevos(av, { ...todo, aire: E.aire }) : [], firma = JSON.stringify([rapido, todo.px, todo.liga, todo.p, E.partidos, cola.length]);
      if (rapido || firma !== antes || Date.now() - ultimo > 60 * MIN) { const n = Math.floor(Date.now() / TURNO); R.subir({ 'vivo.json': todo, 'partidos.json': E.partidos, 'avisos.json': av, ...(rapido ? { [`v/${n}.json`]: turno } : {}) }); antes = firma; ultimo = Date.now(); console.log(`${new Date().toISOString().slice(11, 19)} ${rapido ? 'en juego' : 'quieto'}, ${pedidos} pedidos`); }
      if (cola.length) mandar(K, av, cola).catch((e) => console.log(e.message)); // queda anotado antes de mandar: si algo falla, no se repite
      if (rapido) espera = TURNO - (Date.now() % TURNO) + 200; // arranca con cada turno
    } catch (e) { console.log(`En vivo: ${String(e.message).split('\n')[0]}`); espera = [401, 403, 429].includes(e.codigo) ? 5 * MIN : 20e3; }
    await new Promise((r) => setTimeout(r, espera));
  }
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await prender(process.argv[2] ?? '.');
