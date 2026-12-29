import { novoJogo, tocar, ESPACOS } from './regras.js';
import { LUGARES, QUANTOS, VISIVEL } from './fases.js';
import { empilhar, carregar, achar } from './pilha.js';
import { OBJETOS, desenho } from './objetos.js';

const $ = id => document.getElementById(id);
const CHAVE = 'casa-arrumada';
const salvo = { prontas: {}, som: true, viuAjuda: false }; // prontas: { lugar: quantas fases já venceu }
try { Object.assign(salvo, JSON.parse(localStorage.getItem(CHAVE))); } catch { /* começa do zero */ }
const salvar = () => { try { localStorage.setItem(CHAVE, JSON.stringify(salvo)); } catch { /* sem espaço: segue sem salvar */ } };

const calmo = matchMedia('(prefers-reduced-motion: reduce)');
const embaralhar = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const limite = v => Math.max(0, Math.min(1, v));

let lugar = LUGARES[0], fase = 0, jogo, erradas, partida = 0, toques = [], ocupado = false;

function falar(palavra, sempre = false) {
  if (!('speechSynthesis' in window) || (!salvo.som && !sempre)) return;
  speechSynthesis.cancel();
  const f = new SpeechSynthesisUtterance(palavra);
  f.lang = 'en-US'; f.rate = .8;
  const voz = speechSynthesis.getVoices().find(v => v.lang.replace('_', '-') === 'en-US');
  if (voz) f.voice = voz;
  speechSynthesis.speak(f);
}

/* ---------- telas ---------- */
function mostrarInicio() {
  partida++;
  $('jogo').hidden = true; $('inicio').hidden = false;
  $('lugares').innerHTML = LUGARES.map((l, k) => {
    const prontas = salvo.prontas[l.id] || 0;
    const botoes = l.fases.map((_, i) => `<button class="fase ${i < prontas ? 'pronta' : ''}" data-lugar="${k}" data-fase="${i}" aria-label="${l.nome}, fase ${i + 1}" ${i > prontas ? 'disabled' : ''}>${i + 1}<small>${i > prontas ? 'fechada' : i < prontas ? '✓ pronta' : 'jogar'}</small></button>`).join('');
    return `<section class="lugar"><h2 style="background-image:url(img/lugar-${l.id}.webp)">${desenho(l.capa)}<span>${l.nome}</span></h2><div class="fases">${botoes}</div></section>`;
  }).join('');
}

async function comecar(l, i) {
  partida++;
  lugar = l; fase = i; toques = []; ocupado = false; erradas = new Set();
  const palavras = lugar.fases[i], quantos = QUANTOS[i], minha = partida;
  jogo = novoJogo(embaralhar([...palavras]).map(palavra => ({ palavra, total: quantos })));
  $('inicio').hidden = true; $('jogo').hidden = false;
  $('titulo').textContent = `${lugar.nome} ${i + 1}`;
  $('jogo').style.backgroundImage = `url(img/lugar-${lugar.id}.webp)`;
  $('caixas').innerHTML = '<button class="caixa"></button>'.repeat(3);
  jogo.caixas.forEach((c, k) => pintarCaixa(k, c));
  pintarBarra([]);
  $('cena').innerHTML = ''; itens = [];
  $('aviso').textContent = 'Fazendo a bagunça…';
  const lista = embaralhar(palavras.flatMap(palavra => Array.from({ length: quantos }, (_, copia) => ({ palavra, copia }))));
  try { await carregar(lista); } catch {
    if (minha === partida) $('aviso').textContent = 'Sem internet para carregar as imagens. Tente de novo.';
    return;
  }
  if (minha !== partida) return;
  itens = empilhar(lista, $('cena'), $('jogo'), lugar.id, VISIVEL[i]);
  $('cena').append(...itens.map((o, k) => {
    const el = document.createElement('div');
    el.className = 'obj';
    el.innerHTML = desenho(o.palavra, o.copia);
    el.style.cssText = `width:${o.t}px;height:${o.t}px;left:${o.x / $('cena').clientWidth * 100}%;top:${o.y / $('cena').clientHeight * 100}%;margin:${-o.t / 2}px;rotate:${o.giro}rad;z-index:${o.z}`;
    return Object.assign(o, { id: k, el }).el;
  }));
  $('aviso').textContent = 'Leia a caixa e toque no objeto certo.';
}

/* ---------- desenho da tela ---------- */
function pintarCaixa(i, c) {
  const el = $('caixas').children[i];
  el.classList.toggle('vazia', !c);
  if (c) { el.dataset.palavra = c.palavra; el.innerHTML = `<b lang="en" class="${c.palavra.length > 7 ? 'longa' : ''}">${c.palavra}</b><span>${c.tem}/${c.total}</span>`; }
}

let naBarra = [];
function pintarBarra(itens) {
  naBarra = itens;
  $('barra').innerHTML = Array.from({ length: ESPACOS }, (_, i) => itens[i]
    ? `<button class="vaga" data-vaga="${i}" aria-label="Ver tradução de ${itens[i].palavra}">${desenho(itens[i].palavra, itens[i].copia)}</button>`
    : '<div class="vaga"></div>').join('');
  $('barra').classList.toggle('perigo', itens.length >= ESPACOS - 2);
}

let itens = [];
function voar(item, de, para) {
  const a = de.getBoundingClientRect(), b = para.getBoundingClientRect();
  const lado = de.offsetWidth || a.width, alvo = Math.min(b.height, b.width) * .8;
  const v = document.createElement('div');
  v.className = 'voando';
  v.innerHTML = desenho(item.palavra, item.copia);
  v.style.cssText = `width:${lado}px;height:${lado}px;left:${a.left + a.width / 2 - lado / 2}px;top:${a.top + a.height / 2 - lado / 2}px`;
  document.body.append(v);
  const dx = b.left + b.width / 2 - a.left - a.width / 2, dy = b.top + b.height / 2 - a.top - a.height / 2;
  return v.animate([{ transform: 'none' }, { transform: `translate(${dx}px,${dy}px) scale(${alvo / lado})` }],
    { duration: calmo.matches ? 1 : 380, easing: 'ease-in-out' }).finished.finally(() => v.remove());
}
const pular = (el, quadros) => el.animate(quadros, { duration: calmo.matches ? 1 : 260 }).finished;

/* ---------- jogada ---------- */
async function jogar() {
  if (ocupado) return;
  ocupado = true;
  const minha = partida;
  while (toques.length) {
    const item = toques.shift();
    for (const passo of tocar(jogo, item)) {
      await mostrar(passo);
      if (minha !== partida) return; // saiu ou recomeçou no meio da animação
    }
  }
  ocupado = false;
}

async function mostrar(p) {
  const caixa = $('caixas').children[p.caixa];
  if (p.tipo === 'acertou' || p.tipo === 'saiuDaBarra') {
    const minha = partida;
    let de = p.item.el;
    if (p.tipo === 'saiuDaBarra') de = $('barra').children[naBarra.indexOf(p.item)];
    falar(p.item.palavra);
    const voo = voar(p.item, de, caixa);
    if (p.tipo === 'acertou') {
      de.remove();
      $('aviso').textContent = 'Muito bem!';
    } else {
      de.style.visibility = 'hidden';
      $('aviso').textContent = 'Este já estava na barra!';
    }
    await voo;
    if (minha !== partida) return;
    if (p.tipo === 'saiuDaBarra') pintarBarra(naBarra.filter(x => x !== p.item));
    caixa.querySelector('span').textContent = `${p.tem}/${caixa.querySelector('span').textContent.split('/')[1]}`;
    pular(caixa, [{ scale: 1 }, { scale: 1.08 }, { scale: 1 }]);
  } else if (p.tipo === 'errou') {
    const minha = partida;
    erradas.add(p.item.palavra);
    falar(p.item.palavra);
    const voo = voar(p.item, p.item.el, $('barra').children[p.lugar]);
    p.item.el.remove();
    await voo;
    if (minha !== partida) return;
    pintarBarra([...naBarra, p.item]);
    $('aviso').innerHTML = `<span>Não serve agora:</span><button data-ver="${p.item.palavra}" data-copia="${p.item.copia}"><span lang="en">${p.item.palavra}</span><small>ver tradução</small></button>`;
    pular($('barra'), [{ translate: 0 }, { translate: '-6px' }, { translate: '6px' }, { translate: 0 }]);
  } else if (p.tipo === 'trocou') {
    await pular(caixa, [{ transform: 'none', opacity: 1 }, { transform: 'translateY(-60px)', opacity: 0 }]);
    pintarCaixa(p.caixa, p.nova);
    if (p.nova) await pular(caixa, [{ transform: 'translateY(-60px)', opacity: 0 }, { transform: 'none', opacity: 1 }]);
  } else if (p.tipo === 'perdeu') fim(false);
  else if (p.tipo === 'ganhou') fim(true);
}

$('cena').addEventListener('click', e => {
  if (jogo.estado !== 'jogando') return;
  const c = $('cena').getBoundingClientRect();
  const item = achar(itens.filter(i => i.el.isConnected && !toques.includes(i)), e.clientX - c.left, e.clientY - c.top, c.width, c.height);
  if (item) { toques.push(item); jogar(); }
});

/* ---------- cartões ---------- */
const cartao = $('cartao');
let aoFechar = null;
function abrir(html, fechar = null) { aoFechar = fechar; cartao.innerHTML = html; if (!cartao.open) cartao.showModal(); cartao.scrollTop = 0; }

function traduzir(palavra, copia) {
  abrir(`<div class="grande">${desenho(palavra, copia)}</div>
    <p class="en" lang="en">${palavra}</p><p class="pt">${OBJETOS[palavra].pt}</p>
    <button class="botao claro" data-falar="${palavra}">🔊 Ouvir</button><button class="botao" data-acao="fechar">Continuar</button>`);
}

function ajuda() {
  salvo.viuAjuda = true; salvar();
  abrir(`<h2>Como jogar</h2><ol class="como">
    <li>Leia a palavra em inglês na caixa.</li>
    <li>Toque no objeto certo.</li>
    <li>Se errar, ele fica preso na barra. Toque nele para ver a tradução.</li>
    <li>Se depois abrir a caixa dele, ele vai sozinho.</li>
    <li>Não deixe a barra encher!</li></ol>
    <button class="botao" data-acao="fechar">Entendi</button>`);
}

function fim(ganhou) {
  const lista = [...erradas].map(p => `<li>${desenho(p)}<b lang="en">${p}</b><span>${OBJETOS[p].pt}</span></li>`).join('');
  const palavras = lista ? `<p>Palavras para lembrar:</p><ul class="lista">${lista}</ul>` : '<p class="sub">Você não errou nenhuma palavra!</p>';
  const ultima = fase === lugar.fases.length - 1;
  if (ganhou) { salvo.prontas[lugar.id] = Math.max(salvo.prontas[lugar.id] || 0, fase + 1); salvar(); }
  abrir(`<h2>${ganhou ? '🎉 Tudo arrumado!' : 'A barra encheu!'}</h2>${palavras}
    ${ganhou && !ultima ? '<button class="botao" data-acao="proxima">Próxima fase</button>' : ''}
    <button class="botao ${ganhou && !ultima ? 'claro' : ''}" data-acao="repetir">${ganhou ? 'Jogar de novo' : 'Tentar de novo'}</button>
    <button class="botao claro" data-acao="inicio">Ver os lugares</button>`, mostrarInicio);
}

cartao.addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) return;
  if (b.dataset.falar) return falar(b.dataset.falar, true);
  aoFechar = null;
  cartao.close();
  if (b.dataset.acao === 'proxima') comecar(lugar, fase + 1);
  if (b.dataset.acao === 'repetir') comecar(lugar, fase);
  if (b.dataset.acao === 'inicio') mostrarInicio();
});
// botão Voltar do Android fecha o cartão sem passar pelos botões acima
cartao.addEventListener('close', () => { const f = aoFechar; aoFechar = null; f?.(); });

$('barra').addEventListener('click', e => {
  const i = e.target.closest('[data-vaga]')?.dataset.vaga;
  if (i !== undefined) traduzir(naBarra[i].palavra, naBarra[i].copia);
});
$('aviso').addEventListener('click', e => {
  const b = e.target.closest('[data-ver]');
  if (b) traduzir(b.dataset.ver, +b.dataset.copia);
});
$('caixas').addEventListener('click', e => { const c = e.target.closest('.caixa'); if (c) falar(c.dataset.palavra, true); });
$('lugares').addEventListener('click', e => { const b = e.target.closest('button'); if (b) comecar(LUGARES[b.dataset.lugar], +b.dataset.fase); });
$('como').addEventListener('click', ajuda);
$('voltar').addEventListener('click', mostrarInicio);
const pintarSom = () => { $('som').textContent = salvo.som ? '🔊 Som' : '🔇 Mudo'; };
$('som').addEventListener('click', () => { salvo.som = !salvo.som; salvar(); pintarSom(); if (!salvo.som && 'speechSynthesis' in window) speechSynthesis.cancel(); });

pintarSom();
mostrarInicio();
if (!salvo.viuAjuda) ajuda();
// No computador (localhost) fica sem cache, para ver as mudanças na hora.
if ('serviceWorker' in navigator && !['localhost', '127.0.0.1'].includes(location.hostname)) navigator.serviceWorker.register('sw.js');
