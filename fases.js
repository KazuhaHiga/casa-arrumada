// Cada lugar tem 12 palavras ou mais (chaves de objetos.js), das mais fáceis para as mais difíceis.
// Cada fase usa um trecho da lista; as palavras se repetem de uma fase para outra, para fixar.
const quatro = p => [p.slice(0, 6), p.slice(4, 11), p.slice(3), p];

export const QUANTOS = [4, 5, 5, 5]; // objetos de cada palavra, por fase
export const VISIVEL = [.5, .42, .36, .32]; // quanto de cada objeto aparece, no mínimo, na pilha
export const LUGARES = [
  { id: 'cozinha', nome: 'Cozinha', capa: 'mug', fases: [
    ['apple', 'banana', 'egg', 'mug', 'bread', 'spoon'],
    ['bottle', 'carrot', 'knife', 'bowl', 'fork', 'spoon', 'bread', 'cheese'],
    ['pan', 'corn', 'glass', 'pot', 'plate', 'bowl', 'carrot', 'tomato', 'knife', 'banana'],
    ['kettle', 'glove', 'pan', 'pot', 'glass', 'mug', 'bottle', 'corn', 'fork', 'cheese', 'egg', 'plate'],
  ] },
  { id: 'sala', nome: 'Sala', capa: 'lamp', fases: quatro(['radio', 'book', 'lamp', 'clock', 'key', 'phone', 'plant', 'vase', 'candle', 'pillow', 'picture', 'basket']) },
  { id: 'quarto', nome: 'Quarto', capa: 'dress', fases: quatro(['shoe', 'hat', 'dress', 'sock', 'bag', 'ring', 'shirt', 'pants', 'umbrella', 'belt', 'scarf', 'skirt']) },
  { id: 'jardim', nome: 'Jardim', capa: 'flower', fases: quatro(['flower', 'cat', 'bird', 'bee', 'leaf', 'frog', 'butterfly', 'boot', 'bucket', 'mushroom', 'snail', 'shovel']) },
  { id: 'doceria', nome: 'Doceria', capa: 'cupcake', fases: quatro(['cake', 'milk', 'cookie', 'ice cream', 'juice', 'candy', 'donut', 'pie', 'popcorn', 'cherry', 'cupcake', 'lollipop']) },
];
