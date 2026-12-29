// Monta a pilha: escolhe onde cada objeto fica, um por cima do outro, sem esconder nenhum por inteiro.
import { arquivo } from './objetos.js';
import { MAPAS } from './mapas.js';

const N = 32;            // resolução do recorte de cada objeto
const mascaras = new Map();

export async function carregar(lista) {
  await Promise.all([...new Set(lista.map(o => arquivo(o.palavra, o.copia)))].filter(f => !mascaras.has(f)).map(async f => {
    const img = new Image(); img.src = f; await img.decode();
    const c = document.createElement('canvas'); c.width = c.height = N;
    const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(img, 0, 0, N, N);
    const d = x.getImageData(0, 0, N, N).data;
    mascaras.set(f, Uint8Array.from({ length: N * N }, (_, i) => d[i * 4 + 3] > 150 ? 1 : 0));
  }));
}

// o ponto (px, py) cai no desenho do objeto, e não na parte transparente?
function dentro(o, px, py) {
  const dx = px - o.x, dy = py - o.y, c = Math.cos(-o.giro), s = Math.sin(-o.giro);
  const u = ((dx * c - dy * s) / o.t + .5) * N | 0, v = ((dx * s + dy * c) / o.t + .5) * N | 0;
  return u >= 0 && v >= 0 && u < N && v < N && o.mascara[v * N + u] === 1;
}

// parte visível (0 a 1) de cada objeto; o de maior z fica na frente
export function visiveis(itens, W, H) {
  const P = 3, larg = Math.ceil(W / P), dono = new Uint8Array(larg * Math.ceil(H / P));
  for (const o of [...itens].sort((a, b) => b.z - a.z)) {
    let total = 0, livre = 0; const r = o.t * .7;
    for (let y = Math.max(0, (o.y - r) / P | 0); y < Math.min(H, o.y + r) / P; y++) for (let x = Math.max(0, (o.x - r) / P | 0); x < Math.min(W, o.x + r) / P; x++) {
      if (!dentro(o, x * P, y * P)) continue;
      total++; const k = y * larg + x;
      if (!dono[k]) { dono[k] = 1; livre++; }
    }
    o.visivel = total ? livre / total : 0;
  }
}

export function empilhar(lista, cena, tela, lugar, minimo) {
  const W = cena.clientWidth, H = cena.clientHeight, mapa = MAPAS[lugar];
  // posição do fundo na tela: mesma conta do "center bottom / cover" do CSS
  const e = Math.max(tela.clientWidth / 1080, tela.clientHeight / 1920), fx = (tela.clientWidth - 1080 * e) / 2, fy = tela.clientHeight - 1920 * e;
  const apoia = (x, y) => mapa[(y + cena.offsetTop - fy) / e / 20 | 0]?.[(x - fx) / e / 20 | 0] === '1';
  let t = Math.max(62, Math.min(96, Math.sqrt(W * H * 1.35 / lista.length)));
  const itens = lista.map(o => ({ ...o, mascara: mascaras.get(arquivo(o.palavra, o.copia)), giro: (Math.random() - .5) * .8 }));

  const colocar = (o, tentativas) => {
    let melhor = -1;
    for (let k = 0, v = 0; k < 400 && v < tentativas; k++) {
      const x = t * .46 + Math.random() * (W - t * .92), base = t * .8 + Math.random() * (H - t * .84);
      if (!apoia(x, base)) continue;
      v++;
      let d = 1e9;
      for (const q of itens) if (q !== o && q.t) d = Math.min(d, Math.hypot(q.x - x, q.base - base));
      if (d > melhor) { melhor = d; Object.assign(o, { x, base, y: base - t * .32, t, z: Math.round(base) }); }
    }
    if (melhor < 0) Object.assign(o, { x: W / 2, base: H * .8, y: H * .8 - t * .32, t, z: Math.round(H * .8) });
  };
  for (;;) {
    for (const o of itens) o.t = 0;
    for (const o of itens) colocar(o, 4);
    for (let volta = 0; volta < 70; volta++) {
      visiveis(itens, W, H);
      const ruins = itens.filter(o => o.visivel < minimo);
      if (!ruins.length) return itens;
      for (const o of ruins) if (volta < 8 || Math.random() < .6) colocar(o, 14);
    }
    if (t < 44) return itens;
    t *= .95; // não coube: diminui um pouco e tenta outra vez
  }
}

// objeto tocado: o da frente; se o toque caiu no vão, vale o que estiver a até 22 px do dedo
export function achar(itens, px, py, W, H) {
  // a cena pode ter mudado de tamanho depois da montagem
  const naFrente = [...itens].sort((a, b) => b.z - a.z || b.id - a.id)
    .map(o => ({ o, onde: { ...o, x: parseFloat(o.el.style.left) / 100 * W, y: parseFloat(o.el.style.top) / 100 * H } }));
  for (const raio of [0, 6, 12, 22]) for (let k = 0; k < (raio ? 12 : 1); k++) {
    const x = px + Math.cos(k * Math.PI / 6) * raio, y = py + Math.sin(k * Math.PI / 6) * raio;
    const certo = naFrente.find(n => dentro(n.onde, x, y));
    if (certo) return certo.o;
  }
}
