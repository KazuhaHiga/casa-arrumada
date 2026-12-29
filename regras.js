// Regras do jogo, sem nada de tela. Testadas em testes/regras.test.js.
export const ESPACOS = 7;
const CAIXAS_ABERTAS = 3;

// pedidos: [{ palavra, total }], na ordem em que as caixas aparecem.
export function novoJogo(pedidos) {
  const caixas = pedidos.map(p => ({ palavra: p.palavra, total: p.total, tem: 0 }));
  return { caixas: caixas.slice(0, CAIXAS_ABERTAS), fila: caixas.slice(CAIXAS_ABERTAS), barra: [], estado: 'jogando' };
}

const caixaPara = (jogo, item) => jogo.caixas.findIndex(c => c && c.palavra === item.palavra && c.tem < c.total);

// Aplica o toque e devolve, em ordem, o que a tela precisa mostrar.
export function tocar(jogo, item) {
  if (jogo.estado !== 'jogando') return [];
  const passos = [];
  const i = caixaPara(jogo, item);
  if (i < 0) {
    jogo.barra.push(item);
    passos.push({ tipo: 'errou', item, lugar: jogo.barra.length - 1 });
    if (jogo.barra.length >= ESPACOS) {
      jogo.estado = 'perdeu';
      passos.push({ tipo: 'perdeu' });
    }
    return passos;
  }
  jogo.caixas[i].tem++;
  passos.push({ tipo: 'acertou', item, caixa: i, tem: jogo.caixas[i].tem });

  // Caixa cheia sai, entra a próxima, e a barra manda para ela o que servir.
  let cheia;
  while ((cheia = jogo.caixas.findIndex(c => c && c.tem === c.total)) >= 0) {
    const nova = jogo.fila.shift() || null;
    jogo.caixas[cheia] = nova;
    passos.push({ tipo: 'trocou', caixa: cheia, nova: nova && { ...nova } });
    for (const preso of [...jogo.barra]) {
      const c = caixaPara(jogo, preso);
      if (c < 0) continue;
      jogo.barra.splice(jogo.barra.indexOf(preso), 1);
      jogo.caixas[c].tem++;
      passos.push({ tipo: 'saiuDaBarra', item: preso, caixa: c, tem: jogo.caixas[c].tem });
    }
  }
  if (jogo.caixas.every(c => !c)) {
    jogo.estado = 'ganhou';
    passos.push({ tipo: 'ganhou' });
  }
  return passos;
}
