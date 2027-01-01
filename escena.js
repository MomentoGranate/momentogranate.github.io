// La cancha en 3D de La tanda: jugadores, arco, red, tribuna y pelota, dibujados con WebGL y sin librerías.
// Medidas en metros: el arco está en z = 0 (7,32 x 2,44) y la pelota sale de z = 11. Los cuerpos son huesos (cápsulas) que se mueven con poses.
const G = Math.PI / 180, MIX = (a, b, k) => a + (b - a) * k, cla = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), su = (k) => { k = cla(k); return k * k * (3 - 2 * k); }, sale = (k) => 1 - (1 - cla(k)) ** 3;
const sum = (a, b, e = 1) => [a[0] + b[0] * e, a[1] + b[1] * e, a[2] + b[2] * e], punto = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], nor = (a) => { const l = Math.hypot(...a) || 1; return a.map((x) => x / l); };
const por = (A, B) => { const r = []; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) r.push(A[i * 3] * B[j] + A[i * 3 + 1] * B[3 + j] + A[i * 3 + 2] * B[6 + j]); return r; }, ap = (M, v) => [0, 3, 6].map((i) => M[i] * v[0] + M[i + 1] * v[1] + M[i + 2] * v[2]);
const Rx = (a) => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }, Ry = (a) => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }, Rz = (a) => { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; };
export const AX = 3.66, AY = 2.44, PUNTO = 11;

// ---------- Camisetas ----------
const liso = (c) => (x) => { x.fillStyle = c; x.fillRect(0, 0, 256, 256); }, rayas = (a, b, n = 7) => (x) => { for (let i = 0; i < n; i++) { x.fillStyle = i % 2 ? b : a; x.fillRect((i * 256) / n, 0, 256 / n + 1, 256); } }, aros = (a, b, n = 6) => (x) => { for (let i = 0; i < n; i++) { x.fillStyle = i % 2 ? b : a; x.fillRect(0, (i * 256) / n, 256, 256 / n + 1); } }, franja = (a, b, y = 100, h = 62) => (x) => { liso(a)(x); x.fillStyle = b; x.fillRect(0, y, 256, h); };
const banda = (a, b) => (x) => { liso(a)(x); x.strokeStyle = b; x.lineWidth = 52; x.beginPath(); x.moveTo(20, -20); x.lineTo(236, 276); x.stroke(); }, uve = (a, b) => (x) => { liso(a)(x); x.strokeStyle = b; x.lineWidth = 34; x.beginPath(); x.moveTo(10, 10); x.lineTo(128, 150); x.lineTo(246, 10); x.stroke(); };
// [cómo se pinta, manga, pantalón, medias]
const ROPA = {
  lanus: [(x) => { liso('#7A1F2B')(x); x.fillStyle = '#ffffff14'; for (let i = 0; i < 256; i += 32) x.fillRect(i, 0, 10, 256); }, '#7A1F2B', '#FFFFFF', '#7A1F2B'], 'san-lorenzo': [rayas('#12306B', '#C8202F'), '#12306B', '#12306B', '#12306B'], 'boca-juniors': [franja('#123A80', '#F4C300'), '#123A80', '#123A80', '#123A80'], 'velez-sarsfield': [uve('#FFFFFF', '#1E4FA3'), '#FFFFFF', '#FFFFFF', '#FFFFFF'], quilmes: [liso('#FFFFFF'), '#FFFFFF', '#1E3A78', '#FFFFFF'], platense: [franja('#FFFFFF', '#6B4226'), '#FFFFFF', '#6B4226', '#FFFFFF'],
  'barracas-central': [rayas('#D22630', '#FFFFFF'), '#D22630', '#FFFFFF', '#D22630'], banfield: [rayas('#0B7A3B', '#FFFFFF'), '#0B7A3B', '#FFFFFF', '#0B7A3B'], 'river-plate': [banda('#FFFFFF', '#D4202C'), '#FFFFFF', '#141414', '#FFFFFF'], 'racing-club': [rayas('#6FB7E6', '#FFFFFF'), '#6FB7E6', '#16284A', '#6FB7E6'], independiente: [liso('#D4141E'), '#D4141E', '#16284A', '#D4141E'], 'atletico-mineiro': [rayas('#151515', '#FFFFFF'), '#151515', '#151515', '#FFFFFF'], junior: [rayas('#D22630', '#FFFFFF'), '#D22630', '#1E3A78', '#FFFFFF'], flamengo: [aros('#C4121F', '#151515'), '#151515', '#FFFFFF', '#C4121F'],
  buzo: [(x) => { liso('#4F6478')(x); x.fillStyle = '#ffffff30'; x.fillRect(0, 40, 256, 16); }, '#4F6478', '#26313C', '#4F6478'], rival: [(x) => { liso('#E0A51B')(x); x.fillStyle = '#00000022'; x.fillRect(0, 40, 256, 16); }, '#E0A51B', '#1B1B1B', '#E0A51B'],
};
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);

// ---------- Poses: ángulos en grados. R derecha, L izquierda. h cadera, k rodilla, a pierna abierta; s hombro, o brazo abierto, e codo ----------
const P0 = { lean: 0, tw: 0, bend: 0, hR: 4, hL: -4, kR: 6, kL: 6, aR: 6, aL: 6, sR: 4, sL: -4, oR: 14, oL: 14, eR: 18, eL: 18, cab: 0, hop: 0 };
const pose = (o) => ({ ...P0, ...o }), entre = (A, B, k) => { const r = {}; for (const q in P0) r[q] = MIX(A[q], B[q], k); return r; };
const cuadros = (l, t) => { let i = 0; while (i < l.length - 1 && t > l[i + 1][0]) i++; if (i === l.length - 1) return l[i][1]; return entre(l[i][1], l[i + 1][1], su((t - l[i][0]) / (l[i + 1][0] - l[i][0]))); };
const QUIETO = (t) => pose({ lean: 7, hR: 10, hL: -6, kR: 10, kL: 8, oR: 20, oL: 20, eR: 28, eL: 28, sR: 2, sL: 2, cab: 8, hop: 0.008 + 0.008 * Math.sin(t / 380) });
const CORRE = (f) => { const s = Math.sin(f), c = Math.cos(f); return pose({ lean: 17, tw: s * 9, hR: 14 + s * 46, hL: 14 - s * 46, kR: 22 + 72 * Math.max(0, c), kL: 22 + 72 * Math.max(0, -c), aR: 2, aL: 2, sR: -s * 48, sL: s * 48, oR: 14, oL: 14, eR: 82, eL: 82, cab: 12, hop: 0.05 * Math.abs(c) }); };
const APOYA = pose({ lean: -4, tw: -26, bend: -10, hL: 30, kL: 20, hR: -42, kR: 92, aR: 16, aL: 2, sL: 22, oL: 88, eL: 14, sR: -52, oR: 30, eR: 28, cab: 22 }), PEGA = pose({ lean: 8, tw: 8, bend: -12, hL: 4, kL: 22, hR: 16, kR: 14, aR: 16, aL: 0, sL: -14, oL: 92, eL: 12, sR: -24, oR: 48, eR: 22, cab: 28 }), SIGUE = pose({ lean: 16, tw: 26, bend: -4, hL: -8, kL: 12, hR: 82, kR: 14, aR: -10, aL: 2, sL: 42, oL: 42, eL: 32, sR: -50, oR: 46, eR: 18, cab: 2 });
const FESTEJA = (t) => { const s = Math.abs(Math.sin(t / 210)); return pose({ lean: -6, hR: 14 * s, hL: 24 * s, kR: 42 * s, kL: 56 * s, sR: 168, sL: 168, oR: 20 + 10 * s, oL: 20 + 10 * s, eR: 14, eL: 14, cab: -18, hop: 0.34 * s }); }, LAMENTA = pose({ lean: 16, hR: 12, hL: 4, kR: 20, kL: 14, sR: 142, sL: 142, oR: 52, oL: 52, eR: 128, eL: 128, cab: 32 });
const GUARDIA = (t, baja = 0) => { const b = Math.abs(Math.sin(t / 230)); return pose({ lean: 27 + 9 * baja, hR: 46 + 14 * baja, hL: 46 + 14 * baja, kR: 62 + 20 * baja + 8 * b, kL: 62 + 20 * baja + 8 * b, aR: 16, aL: 16, sR: 44, sL: 44, oR: 46, oL: 46, eR: 34, eL: 34, cab: -18, hop: 0.03 * b * (1 - baja) }); };
const IMPULSO = pose({ lean: 22, hR: 60, hL: 24, kR: 84, kL: 34, aR: 12, aL: 30, sR: 96, sL: 96, oR: 30, oL: 30, eR: 34, eL: 34, cab: -14 }), VUELA = pose({ lean: -4, hR: -12, hL: 34, kR: 16, kL: 58, aR: 8, aL: 10, sR: 172, sL: 172, oR: 7, oL: 7, eR: 5, eL: 5, cab: 10 }), TIRADO = pose({ lean: 8, hR: 22, hL: 48, kR: 34, kL: 76, aR: 4, aL: 6, sR: 150, sL: 150, oR: 10, oL: 10, eR: 30, eL: 30, cab: 4 });
const BLOQUEA = pose({ lean: 22, hR: 42, hL: 42, kR: 58, kL: 58, aR: 10, aL: 10, sR: 88, sL: 88, oR: 4, oL: 4, eR: 22, eL: 22, cab: 2 }), ABAJO = pose({ lean: 62, hR: 72, hL: 72, kR: 108, kL: 108, aR: 14, aL: 14, sR: 62, sL: 62, oR: 2, oL: 2, eR: 8, eL: 8, cab: -12 });
// Para el lado de la pierna que empuja: la pose en espejo.
const espejo = (p) => ({ ...p, tw: -p.tw, bend: -p.bend, hR: p.hL, hL: p.hR, kR: p.kL, kL: p.kR, aR: p.aL, aL: p.aR, sR: p.sL, sL: p.sR, oR: p.oL, oL: p.oR, eR: p.eL, eL: p.eR });

const dir = (p, a, s) => [s * Math.sin(a * G), -Math.cos(a * G) * Math.cos(p * G), -Math.cos(a * G) * Math.sin(p * G)], PIEL = [0.83, 0.62, 0.49], PELO = [0.13, 0.085, 0.07];
// Devuelve los huesos: [desde, hasta, radios (ancho y fondo en cada punta), hacia la derecha del cuerpo, color o 'tela']
function cuerpo(q, { pos, yaw, roll = 0, suelta = false }, r) {
  const R = por(Rz(roll), Ry(yaw)), T = por(R, por(Rz(-q.bend * G), por(Ry(-q.tw * G), Rx(-q.lean * G)))), der = ap(R, [1, 0, 0]), derT = ap(T, [1, 0, 0]); let O = [...pos]; const J = {};
  for (const [n, s] of [['R', 1], ['L', -1]]) { const c = sum(O, ap(R, [s * 0.098, -0.02, 0])), rod = sum(c, ap(R, dir(q[`h${n}`], q[`a${n}`], s)), 0.44), tob = sum(rod, ap(R, dir(q[`h${n}`] - q[`k${n}`], q[`a${n}`] * 0.6, s)), 0.42), p = q[`h${n}`] - q[`k${n}`] + 90; J[n] = [c, rod, tob, sum(tob, ap(R, dir(MIX(p, 84, suelta ? 0.2 : 0.55), 4, s)), 0.17)]; }
  if (!suelta) { const baja = Math.min(J.R[2][1], J.R[3][1] + 0.03, J.L[2][1], J.L[3][1] + 0.03), d = 0.085 - baja + q.hop; O = sum(O, [0, d, 0]); for (const n of ['R', 'L']) J[n] = J[n].map((v) => sum(v, [0, d, 0])); }
  const cuello = sum(O, ap(T, [0, 0.5, 0])), H = por(T, Rx(-q.cab * G)), cab = sum(cuello, ap(H, [0, 0.185, -0.015])), derH = ap(H, [1, 0, 0]), l = [], manos = [];
  const h = (a, b, r1, r2, d, c, z1 = r1, z2 = r2) => l.push([a, b, [r1, z1, r2, z2], d, c]);
  for (const [n, s] of [['R', 1], ['L', -1]]) { const [c, rod, tob, pie] = J[n], m = (a, b, k) => sum(a, sum(b, a, -1), k);
    h(c, rod, 0.086, 0.056, der, PIEL); h(sum(c, ap(R, [0, 0.03, 0])), m(c, rod, 0.62), 0.108, 0.1, der, r.corto, 0.112, 0.104); h(rod, tob, 0.056, 0.038, der, PIEL); h(m(rod, tob, 0.14), m(rod, tob, 0.94), 0.063, 0.044, der, r.media, 0.07, 0.046); h(sum(tob, [0, -0.02, 0]), pie, 0.047, 0.04, der, [0.09, 0.08, 0.09], 0.045, 0.03);
    const ho = sum(O, ap(T, [s * 0.185, 0.435, 0])), co = sum(ho, ap(T, dir(q[`s${n}`], q[`o${n}`], s)), 0.285), ma = sum(co, ap(T, dir(q[`s${n}`] + q[`e${n}`], q[`o${n}`] * 0.45, s)), 0.255);
    h(ho, co, 0.05, 0.041, derT, PIEL); h(ho, m(ho, co, r.larga ? 1 : 0.58), 0.068, r.larga ? 0.055 : 0.07, derT, r.manga); h(co, ma, 0.041, 0.03, derT, r.larga ? r.manga : PIEL); if (r.larga) h(co, m(co, ma, 0.85), 0.055, 0.045, derT, r.manga);
    const pu = sum(ma, nor(sum(ma, co, -1)), 0.07); h(ma, pu, r.larga ? 0.058 : 0.034, r.larga ? 0.066 : 0.03, derT, r.larga ? [0.97, 0.97, 0.97] : PIEL, r.larga ? 0.044 : 0.026, r.larga ? 0.04 : 0.022); manos.push(pu); }
  h(sum(O, ap(R, [0, -0.01, 0])), sum(O, ap(T, [0, 0.1, 0])), 0.152, 0.148, der, r.corto, 0.112, 0.108); h(sum(O, ap(T, [0, 0.07, 0])), sum(O, ap(T, [0, 0.385, 0])), 0.157, 0.196, derT, 'tela', 0.112, 0.124); h(sum(O, ap(T, [-0.12, 0.437, 0.005])), sum(O, ap(T, [0.12, 0.437, 0.005])), 0.073, 0.073, ap(T, [0, 1, 0]), r.manga);
  h(sum(O, ap(T, [0, 0.45, 0])), sum(cuello, ap(H, [0, 0.07, 0])), 0.058, 0.052, derT, PIEL); h(sum(cab, ap(H, [0, -0.045, -0.012])), sum(cab, ap(H, [0, 0.035, 0])), 0.07, 0.083, derH, PIEL, 0.078, 0.097); h(sum(cab, ap(H, [0, 0.015, 0.022])), sum(cab, ap(H, [0, 0.052, 0.008])), 0.083, 0.09, derH, PELO, 0.086, 0.1);
  for (const s of [-1, 1]) { h(sum(cab, ap(H, [s * 0.083, -0.015, 0.005])), sum(cab, ap(H, [s * 0.083, 0.012, 0.005])), 0.012, 0.014, derH, PIEL, 0.02, 0.024); const o = sum(cab, ap(H, [s * 0.032, 0.004, -0.088])); h(o, o, 0.011, 0.011, derH, [0.08, 0.05, 0.05]); h(sum(cab, ap(H, [s * 0.016, 0.03, -0.093])), sum(cab, ap(H, [s * 0.05, 0.033, -0.08])), 0.0065, 0.0065, derH, PELO); }
  return { l, manos, O };
}

// ---------- WebGL ----------
const VH = `attribute vec4 d;uniform mat4 V;uniform vec3 A,B,S;uniform vec4 R;uniform vec4 L;varying vec3 n,w,o;varying float v;void main(){vec3 e=B-A;float l=length(e);vec3 N=l>.0005?e/l:vec3(0.,1.,0.);vec3 X=S-N*dot(S,N);X=length(X)<.01?normalize(cross(N,vec3(.1,.2,1.))):normalize(X);vec3 Z=cross(X,N);vec2 r=mix(R.xy,R.zw,d.w);float c=min(r.x,r.y);vec3 p=mix(A,B,d.w)+X*d.x*r.x+Z*d.z*r.y+N*d.y*c;n=normalize(X*d.x/r.x+Z*d.z/r.y+N*d.y/c);o=vec3(d.x,d.y,d.z);v=d.w+d.y*c/max(l,.01)*step(.001,l);if(L.w>.5){p-=L.xyz*(p.y/L.y);p.y=.012;}w=p;gl_Position=V*vec4(p,1.);}`;
const FH = `precision highp float;varying vec3 n,w,o;varying float v;uniform vec3 C,ojo;uniform vec4 L;uniform float M;uniform sampler2D T;uniform mat3 Q;void main(){if(L.w>.5){gl_FragColor=vec4(.02,.05,.03,.36);return;}vec3 N=normalize(n),E=normalize(ojo-w),b=C;float br=.12;
if(M>.5&&M<1.5){float u=o.z>0.?(o.x*.5+.5)*.5:.5+(.5-o.x*.5)*.5;b=texture2D(T,vec2(u,1.-clamp(v*.86+.07,0.,1.))).rgb;}
if(M>1.5){vec3 q=Q*N;float m=0.;const float f=1.618034;vec3 a=abs(q);vec3 k=normalize(vec3(0.,1.,f));m=max(max(dot(a,k.xyz),dot(a,k.zxy)),dot(a,k.yzx));b=mix(vec3(.97),vec3(.07,.05,.06),smoothstep(.925,.94,m));br=.5;}
float di=max(dot(N,normalize(L.xyz)),0.),d2=max(dot(N,normalize(vec3(-.75,.45,.5))),0.);vec3 c=b*(.36+.2*N.y+.66*di+.22*d2);c+=pow(1.-max(dot(N,E),0.),3.)*.26*vec3(1.,.9,.86);c+=pow(max(dot(reflect(-normalize(L.xyz),N),E),0.),28.)*br;gl_FragColor=vec4(c,1.);}`;
const VP = `attribute vec3 p;attribute vec4 q;uniform mat4 V;uniform float Z;varying vec4 c;varying vec3 w;void main(){c=q;w=p;gl_Position=V*vec4(p,1.);gl_PointSize=Z/gl_Position.w;}`;
const FP = `precision highp float;varying vec4 c;varying vec3 w;uniform float M,t,salta;uniform sampler2D T;
float li(float x,float a,float g){return 1.-smoothstep(a,a+g,abs(x));}
void main(){if(M<.5){gl_FragColor=c;return;}
if(M<1.5){float s=step(.5,fract(w.z/5.5+.02));vec3 a=mix(vec3(.105,.33,.19),vec3(.135,.395,.225),s);float ru=fract(sin(dot(floor(w.xz*26.),vec2(12.98,78.23)))*43758.5);a*=.93+.11*ru;float g=.02+.0016*length(w.xz-vec2(0.,20.));float l=li(w.z,.06,g);l=max(l,li(w.z-5.5,.06,g)*step(abs(w.x),9.16));l=max(l,li(abs(w.x)-9.16,.06,g)*step(w.z,5.5)*step(0.,w.z));l=max(l,li(w.z-16.5,.06,g));l=max(l,1.-smoothstep(.11,.14,length((w.xz-vec2(0.,11.)))));a=mix(a,vec3(.93,.95,.92),l*.88);float d=length((w.xz-vec2(0.,7.))*vec2(.055,.05));a*=1.14-.5*smoothstep(.1,1.35,d);gl_FragColor=vec4(a,1.);return;}
vec2 u=c.xy;if(M<2.5){float k=floor(u.x*22.)+7.*floor(u.y*22.);u.y-=salta*abs(sin(t*.011+k*2.4))*.016;vec3 a=texture2D(T,u).rgb;a*=c.z;gl_FragColor=vec4(a,1.);return;}
gl_FragColor=vec4(texture2D(T,u).rgb*c.z,1.);}`;

function gente() { // la tribuna: hileras de hinchas, casi todos de granate
  const c = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d'); x.fillStyle = '#1d070c'; x.fillRect(0, 0, 512, 512); let s = 7; const az = () => (s = (s * 16807) % 2147483647) / 2147483647, TE = ['#7A1F2B', '#7A1F2B', '#8f2735', '#651722', '#7A1F2B', '#efe6e6', '#a33a47', '#2b2023'];
  for (let f = 0; f < 22; f++) for (let i = -1; i < 23; i++) { const X = i * 23.3 + (f % 2 ? 11 : 0) + az() * 5, Y = f * 23.3 + az() * 4, t = TE[Math.floor(az() * TE.length)], al = az() < 0.2; x.fillStyle = t; x.beginPath(); x.roundRect(X + 2, Y + 11, 17, 18, 6); x.fill(); if (al) { x.strokeStyle = t; x.lineWidth = 4; x.beginPath(); x.moveTo(X + 4, Y + 14); x.lineTo(X + 1, Y); x.moveTo(X + 17, Y + 14); x.lineTo(X + 21, Y); x.stroke(); } x.fillStyle = ['#c99674', '#b98262', '#d8aa8a', '#a06c4e'][Math.floor(az() * 4)]; x.beginPath(); x.arc(X + 10.500, Y + 7, 5, 0, 7); x.fill(); x.fillStyle = ['#1f1512', '#2b1c16', '#7A1F2B', '#efe6e6'][Math.floor(az() * 4)]; x.beginPath(); x.arc(X + 10.5, Y + 5.6, 5.2, Math.PI, 0); x.fill(); }
  return c;
}
function cartel() { const c = document.createElement('canvas'); c.width = 1024; c.height = 128; const x = c.getContext('2d'); x.fillStyle = '#4E1019'; x.fillRect(0, 0, 1024, 128); x.fillStyle = '#F0CD86'; x.fillRect(0, 118, 1024, 10); x.scale(1.27, 1); x.fillStyle = '#fff'; x.font = '400 82px Anton, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('MOMENTO GRANATE', 403, 62); return c; }

let guardada = null;
export function escena() {
  if (guardada && !guardada.gl.isContextLost()) return guardada;
  const c = document.createElement('canvas'), gl = c.getContext('webgl', { antialias: true, stencil: true, alpha: false, powerPreference: 'high-performance' }); if (!gl) return null;
  const sh = (t, s) => { const q = gl.createShader(t); gl.shaderSource(q, s); gl.compileShader(q); if (!gl.getShaderParameter(q, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(q)); return q; }, prog = (v, f, at) => { const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, v)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, f)); at.forEach((a, i) => gl.bindAttribLocation(p, i, a)); gl.linkProgram(p); const u = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(p, i).name; u[n] = gl.getUniformLocation(p, n); } return { p, u }; };
  const H = prog(VH, FH, ['d']), S = prog(VP, FP, ['p', 'q']), tex = (cv, rep) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, cv); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); const w = rep ? gl.REPEAT : gl.CLAMP_TO_EDGE; gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, w); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, w); return t; };
  // La cápsula de la que salen todos los huesos
  const nu = 18, nv = 10, vs = [], ix = []; for (let j = 0; j <= nv + 1; j++) { const t = j > nv / 2 ? 1 : 0, a = ((j - t) / nv - 0.5) * Math.PI; for (let i = 0; i <= nu; i++) { const b = (i / nu) * Math.PI * 2; vs.push(Math.cos(a) * Math.cos(b), Math.sin(a), Math.cos(a) * Math.sin(b), t); } } for (let j = 0; j <= nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + nu + 1; ix.push(a, b, a + 1, b, b + 1, a + 1); }
  const buf = (tipo, d, uso = gl.STATIC_DRAW) => { const b = gl.createBuffer(); gl.bindBuffer(tipo, b); gl.bufferData(tipo, d, uso); return b; }, bV = buf(gl.ARRAY_BUFFER, new Float32Array(vs)), bI = buf(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(ix));
  const tri = (...l) => l.flat(), cuad = (a, b, c2, d, q) => [[a, q[0]], [b, q[1]], [c2, q[2]], [a, q[0]], [c2, q[2]], [d, q[3]]].flatMap(([p, u]) => [...p, ...u]), nada = [[0, 0, 0, 1], [0, 0, 0, 1], [0, 0, 0, 1], [0, 0, 0, 1]];
  const PISO = new Float32Array(cuad([-45, 0, -30], [45, 0, -30], [45, 0, 40], [-45, 0, 40], nada)), TRIB = new Float32Array(tri(cuad([-34, 0.9, -7], [34, 0.9, -7], [34, 11, -20], [-34, 11, -20], [[0, 2, 0.66, 1], [6, 2, 0.66, 1], [6, 0, 0.16, 1], [0, 0, 0.16, 1]]))), CART = new Float32Array(cuad([-36, 0, -6], [36, 0, -6], [36, 0.95, -6], [-36, 0.95, -6], [[0, 1, 0.9, 1], [12, 1, 0.9, 1], [12, 0, 0.9, 1], [0, 0, 0.9, 1]]));
  const bPiso = buf(gl.ARRAY_BUFFER, PISO), bTrib = buf(gl.ARRAY_BUFFER, TRIB), bCart = buf(gl.ARRAY_BUFFER, CART), bMov = gl.createBuffer(), tGente = tex(gente(), true), tCart = tex(cartel(), true), telas = new Map();
  let V, cam, ojoDer, ojoArr, ojoFr, mitad, lado = 0;
  const vista = (ojo, a, ancho) => { ojoFr = nor(sum(a, ojo, -1)); ojoDer = nor(cruz(ojoFr, [0, 1, 0])); ojoArr = cruz(ojoDer, ojoFr); cam = ojo; mitad = ancho; const f = 1 / ancho, n = 1, l = 70, A = -(l + n) / (l - n), B = (-2 * l * n) / (l - n), x = ojoDer, y = ojoArr, z = ojoFr, tx = -punto(x, ojo), ty = -punto(y, ojo), tz = punto(z, ojo); V = new Float32Array([f * x[0], f * y[0], -A * z[0], z[0], f * x[1], f * y[1], -A * z[1], z[1], f * x[2], f * y[2], -A * z[2], z[2], f * tx, f * ty, A * tz + B, -tz]); };
  const LUZ = nor([0.42, 0.95, 0.5]);
  const tela = (clave, n) => { const k = `${clave}-${n}`; if (!telas.has(k)) { const cv = document.createElement('canvas'); cv.width = 512; cv.height = 256; const x = cv.getContext('2d'); for (const m of [0, 1]) { x.save(); x.translate(m * 256, 0); x.beginPath(); x.rect(0, 0, 256, 256); x.clip(); ROPA[clave][0](x); if (n) { x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; const px = m ? 124 : 150; x.font = `400 ${px}px Anton, sans-serif`; const X = m ? 128 : 128, Y = m ? 96 : 136; x.fillStyle = '#fff'; x.save(); x.translate(X, Y); x.scale(m ? 1.15 : 1.2, 1); x.fillText(String(n), 0, 0); x.restore(); } x.restore(); } telas.set(k, tex(cv)); } return telas.get(k); };
  const usaH = () => { gl.useProgram(H.p); gl.bindBuffer(gl.ARRAY_BUFFER, bV); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, bI); gl.enableVertexAttribArray(0); gl.disableVertexAttribArray(1); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0); gl.uniformMatrix4fv(H.u.V, false, V); gl.uniform3fv(H.u.ojo, cam); gl.uniform1i(H.u.T, 0); };
  const hueso = ([a, b, r, d, col], m = 0) => { gl.uniform3fv(H.u.A, a); gl.uniform3fv(H.u.B, b); gl.uniform4fv(H.u.R, r); gl.uniform3fv(H.u.S, d); gl.uniform1f(H.u.M, col === 'tela' ? 1 : m); if (col !== 'tela') gl.uniform3fv(H.u.C, col); gl.drawElements(gl.TRIANGLES, ix.length, gl.UNSIGNED_SHORT, 0); };
  const usaS = (b, m, datos) => { gl.useProgram(S.p); gl.bindBuffer(gl.ARRAY_BUFFER, b); if (datos) gl.bufferData(gl.ARRAY_BUFFER, datos, gl.DYNAMIC_DRAW); gl.enableVertexAttribArray(0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 28, 0); gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 28, 12); gl.uniformMatrix4fv(S.u.V, false, V); gl.uniform1f(S.u.M, m); gl.uniform1i(S.u.T, 0); };
  function red(golpe) { // la red, que se infla donde pega la pelota
    const d = [], nx = 36, ny = 14, col = [1, 1, 1, 0.34], P = (x, y, z) => { if (golpe) { const q = (x - golpe.x) ** 2 + (y - golpe.y) ** 2; z -= golpe.a * Math.exp(-q / 0.42); y += golpe.a * 0.12 * Math.exp(-q / 0.6); } return [x, y, z]; }, L = (a, b) => d.push(...a, ...col, ...b, ...col), fon = (v) => -(0.75 + 0.95 * v);
    for (let i = 0; i <= nx; i++) { const x = MIX(-AX, AX, i / nx); for (let j = 0; j < ny; j++) L(P(x, AY * (1 - j / ny), fon(j / ny)), P(x, AY * (1 - (j + 1) / ny), fon((j + 1) / ny))); L([x, AY, 0], [x, AY, -0.75]); }
    for (let j = 0; j <= ny; j++) { const v = j / ny; for (let i = 0; i < nx; i++) L(P(MIX(-AX, AX, i / nx), AY * (1 - v), fon(v)), P(MIX(-AX, AX, (i + 1) / nx), AY * (1 - v), fon(v))); for (const s of [-AX, AX]) L([s, AY * (1 - v), 0], [s, AY * (1 - v), fon(v)]); }
    for (let i = 1; i < 4; i++) L([-AX, AY, -0.19 * i], [AX, AY, -0.19 * i]); for (const s of [-AX, AX]) for (let i = 1; i < 8; i++) { const z = -0.21 * i, arriba = z > -0.75 ? AY : AY * (1 - (-z - 0.75) / 0.95); L([s, 0, z], [s, Math.max(0, arriba), z]); }
    return new Float32Array(d);
  }
  const E = { gl, c,
    // De un toque en la pantalla (0 a 1) al plano del arco: [u, v], con u de -1 a 1 y v de 0 a 1
    alArco: (fx, fy) => { const d = sum(sum(ojoFr, ojoDer, (fx * 2 - 1) * mitad), ojoArr, (1 - fy * 2) * mitad), k = -cam[2] / d[2]; return [(cam[0] + d[0] * k) / AX, (cam[1] + d[1] * k) / AY]; },
    aPantalla: (p) => { const r = sum(p, cam, -1), z = punto(r, ojoFr); return [0.5 + punto(r, ojoDer) / z / mitad / 2, 0.5 - punto(r, ojoArr) / z / mitad / 2, 0.5 / z / mitad]; },
    tam: (px) => { if (px !== lado) { lado = px; c.width = c.height = px; } }, vista,
    // s: { t, figuras: [{ q, ...donde, ropa, n, larga }], bola: { p, giro, r }, estela, golpe, salta, papeles }
    pinta: (s) => {
      gl.viewport(0, 0, lado, lado); gl.clearColor(0.09, 0.02, 0.035, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT | gl.STENCIL_BUFFER_BIT); gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.activeTexture(gl.TEXTURE0);
      usaS(bPiso, 1); gl.uniform1f(S.u.t, s.t % 1e6); gl.drawArrays(gl.TRIANGLES, 0, 6); gl.bindTexture(gl.TEXTURE_2D, tGente); usaS(bTrib, 2); gl.uniform1f(S.u.salta, s.salta); gl.drawArrays(gl.TRIANGLES, 0, 6); gl.bindTexture(gl.TEXTURE_2D, tCart); usaS(bCart, 3); gl.drawArrays(gl.TRIANGLES, 0, 6);
      const cu = s.figuras.map((f) => { const [, manga, corto, media] = ROPA[f.ropa]; return { f, ...cuerpo(f.q, f, { manga: rgb(manga), corto: rgb(corto), media: rgb(media), larga: f.larga }) }; }), bola = [s.bola.p, s.bola.p, [0.115, 0.115, 0.115, 0.115], [1, 0, 0], [1, 1, 1]], X = [1, 0, 0], BL = [0.95, 0.95, 0.95], palos = [[[-AX - 0.06, 0, 0], [-AX - 0.06, AY + 0.06, 0], [0.06, 0.06, 0.06, 0.06], X, BL], [[AX + 0.06, 0, 0], [AX + 0.06, AY + 0.06, 0], [0.06, 0.06, 0.06, 0.06], X, BL], [[-AX - 0.06, AY + 0.06, 0], [AX + 0.06, AY + 0.06, 0], [0.06, 0.06, 0.06, 0.06], [0, 1, 0], BL]];
      // Sombras en el pasto, una sola vez por punto
      usaH(); gl.uniform4f(H.u.L, ...LUZ, 1); gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.enable(gl.STENCIL_TEST); gl.stencilFunc(gl.EQUAL, 0, 255); gl.stencilOp(gl.KEEP, gl.KEEP, gl.INCR); gl.depthMask(false); for (const q of cu) for (const h of q.l) hueso([...h.slice(0, 4), X]); hueso(bola); for (const p of palos) hueso(p); gl.depthMask(true); gl.disable(gl.STENCIL_TEST); gl.disable(gl.BLEND);
      gl.uniform4f(H.u.L, ...LUZ, 0); for (const p of palos) hueso(p); for (const q of cu) { gl.bindTexture(gl.TEXTURE_2D, tela(q.f.ropa, q.f.n)); for (const h of q.l) hueso(h); } gl.uniformMatrix3fv(H.u.Q, false, s.bola.giro); hueso(bola, 2);
      gl.enable(gl.BLEND); gl.depthMask(false); const r = red(s.golpe); usaS(bMov, 0, r); gl.drawArrays(gl.LINES, 0, r.length / 7);
      if (s.estela?.length > 1) { const d = []; s.estela.forEach((p, i) => { if (!i) return; const a = s.estela[i - 1], k = i / s.estela.length, k0 = (i - 1) / s.estela.length, w = 0.1, al = (z, q, e) => [...sum(z, ojoDer, e * w * q), 1, 1, 1, q * 0.28]; d.push(...al(a, k0, -1), ...al(a, k0, 1), ...al(p, k, 1), ...al(a, k0, -1), ...al(p, k, 1), ...al(p, k, -1)); }); const f = new Float32Array(d); usaS(bMov, 0, f); gl.drawArrays(gl.TRIANGLES, 0, f.length / 7); }
      if (s.papeles?.length) { const f = new Float32Array(s.papeles.flatMap((p) => [...p.p, ...p.c, 1])); usaS(bMov, 0, f); gl.uniform1f(S.u.Z, lado * 0.17); gl.drawArrays(gl.POINTS, 0, s.papeles.length); } gl.depthMask(true);
      return cu;
    } };
  return (guardada = E);
}

// ---------- Cómo se mueve cada uno ----------
const LARGADA = [-1.45, 0.9, 13.2], PLANTA = [-0.3, 0.9, 11.2];
// El pateador. k: de 0 (parado) a 1 (le pega); d: milisegundos después de pegarle; amaga: mientras se mantiene apretado.
export function pateador(t, { k, d, amaga, CARRERA, final }) {
  const yaw = MIX(-0.6, -0.16, su((k - 0.5) * 2)), va = k < 0.05 ? 0 : sale(k * 1.02) ** 1.25, pos = [MIX(LARGADA[0], PLANTA[0], va), 0.9, MIX(LARGADA[2], PLANTA[2], va)];
  if (k <= 0) return { q: amaga ? entre(QUIETO(t), CORRE(t / 62), Math.min(0.42, amaga / 700)) : QUIETO(t), pos, yaw };
  const pega = 1 - 200 / CARRERA, pasos = CARRERA > 700 ? 4 : 2;
  if (k < pega) return { q: entre(QUIETO(t), CORRE((k / pega) * pasos * Math.PI), su(k * 7)), pos, yaw };
  if (k < 1) { const z = (k - pega) / (1 - pega); return { q: cuadros([[0, CORRE(pasos * Math.PI)], [0.48, APOYA], [1, PEGA]], z), pos, yaw }; }
  const fin = final === 'gol' ? FESTEJA(t) : final ? LAMENTA : QUIETO(t), q = cuadros([[0, PEGA], [110, SIGUE], [330, SIGUE], [620, final ? entre(QUIETO(t), fin, 0.2) : QUIETO(t)], [900, fin]], d), ad = su(d / 700) * 0.34;
  return { q, pos: [PLANTA[0] + ad * 0.5, 0.9, PLANTA[2] - ad], yaw };
}
// El arquero. toca: [x, y] en metros adonde llega con las manos; k: cuánto va de la volada; cae: milisegundos desde que llegó.
export function arquero(t, { toca, k, cae, alerta, final }) {
  const ba = Math.sin(t / 430) * 0.16 * (1 - alerta), base = [ba, 0.9, 0.34], yaw = Math.PI; if (!toca) return { q: final === 'festeja' ? FESTEJA(t) : GUARDIA(t, alerta), pos: base, yaw };
  const [x, y] = toca, s = Math.sign(x) || 1, ax = Math.abs(x);
  if (ax < 0.62) { const q = entre(ABAJO, BLOQUEA, su((y - 0.35) / 0.6)), salto = Math.max(0, y - 1.45); const alto = y > 1.5 ? entre(q, pose({ ...VUELA, hL: 8, kL: 20, hR: 4, kR: 14 }), su((y - 1.5) / 0.4)) : q; return { q: { ...entre(GUARDIA(t, 1), alto, su(k * 1.15)), hop: Math.max(0, salto - 0.35) * Math.sin(Math.PI * cla(0.5 * k + cae / 700)) }, pos: [MIX(base[0], x, sale(k)), 0.9, 0.34], yaw }; }
  const MANO = 1.07, minimo = Math.acos(cla((y - 0.26) / MANO, -0.05, 1)), ang = Math.max(minimo, cla(0.5 + (ax - 0.62) * 0.42, 0, 1.42)), fin = [x - s * Math.sin(ang) * MANO, y - Math.cos(ang) * MANO, 0.36];
  const vuela = sale(k), imp = s > 0 ? espejo(IMPULSO) : IMPULSO, vu = s > 0 ? espejo(VUELA) : VUELA, ti = s > 0 ? espejo(TIRADO) : TIRADO, q = k < 1 ? cuadros([[0, GUARDIA(t, 1)], [0.26, imp], [0.82, vu], [1, vu]], k) : entre(vu, ti, su((cae - 120) / 380)), g = cae / 1000, piso = 0.17;
  const roll = -s * (k < 1 ? ang * su(k * 1.18) : MIX(ang, 1.5, su(cae / 330))), yy = k < 1 ? MIX(0.72, fin[1], vuela) + 0.1 * Math.sin(Math.PI * k) : Math.max(piso, fin[1] - 4.9 * g * g), sigue = Math.min(cae, 420) / 420;
  return { q, pos: [MIX(base[0], fin[0], vuela) + s * 0.24 * sale(sigue) * (k < 1 ? 0 : 1), yy, 0.36], yaw, roll, suelta: true };
}
export const girar = (M, ejeX, a) => por(por(Ry(Math.atan2(ejeX, 1) * 0.5), Rx(a)), M), SIN_GIRO = [1, 0, 0, 0, 1, 0, 0, 0, 1];
