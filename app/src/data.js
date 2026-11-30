export const IMG = k => k ? 'assets/' + k + '.jpg' : '';
export const brl = n => 'R$ ' + n.toFixed(2).replace('.', ',');
export const norm = t => (t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
export const CATS = [
  { k: 'todos', l: 'Todos' }, { k: 'gastronomia', l: 'Gastronomia', img: 'vinhos' }, { k: 'arte', l: 'Arte e criatividade', img: 'ceramica' },
  { k: 'musica', l: 'Música e cultura', img: 'show' }, { k: 'bemestar', l: 'Bem-estar', img: 'piquenique' }, { k: 'arlivre', l: 'Ao ar livre', img: 'catedral' },
  { k: 'encontros', l: 'Encontros e conexões', img: 'roda' }, { k: 'especiais', l: 'Experiências especiais', img: 'vinho' }
];
export const catL = k => (CATS.find(c => c.k === k) || {}).l;
export const PARTNERS = {
  p1: { name: 'Ateliê Terra & Forma', type: 'Ateliê de cerâmica', region: 'Lago Sul', mono: 'TF', bg: '#8c2f4f', img: 'ceramica', x: 370, y: 598, desc: 'Ateliê de cerâmica artesanal com turmas pequenas e foco em modelagem manual. Recebe iniciantes e quem quer retomar o contato com o barro.' },
  p2: { name: 'Osteria Lago', type: 'Restaurante', region: 'Lago Sul', mono: 'OL', bg: '#4d2535', img: 'jantar', x: 345, y: 470, desc: 'Cozinha autoral de inspiração italiana, com ingredientes do Cerrado e mesas compartilhadas em noites especiais.' },
  p3: { name: 'Deck Paranoá', type: 'Espaço cultural', region: 'Lago Norte', mono: 'DP', bg: '#2d3a47', img: 'sunset', x: 350, y: 160, desc: 'Deck à beira do lago com programação de música ao vivo e fins de tarde para conhecer gente nova.' },
  p4: { name: 'Adega Entrequadras', type: 'Loja de vinhos', region: 'Asa Sul', mono: 'AE', bg: '#8c2f4f', img: 'vinhos', x: 165, y: 465, desc: 'Loja de vinhos de pequenos produtores, com degustações guiadas e conversa sem formalidade.' },
  p5: { name: 'Livraria Cerrado', type: 'Livraria e café', region: 'Asa Norte', mono: 'LC', bg: '#2d3a47', img: 'roda', x: 140, y: 275, desc: 'Livraria de bairro com café, clube de leitura e rodas de conversa semanais.' },
  p6: { name: 'Casa Ipê', type: 'Casa de shows', region: 'Sudoeste', mono: 'CI', bg: '#4d2535', img: 'show', x: 45, y: 520, desc: 'Palco intimista para shows acústicos e artistas independentes da cena de Brasília.' },
  p7: { name: 'Cesta & Sombra', type: 'Empório de piquenique', region: 'Asa Sul', mono: 'CS', bg: '#2d3a47', img: 'piquenique', x: 85, y: 445, desc: 'Empório que monta cestas de piquenique com produtos de pequenos produtores locais.' },
  p8: { name: 'Coletivo Eixo', type: 'Roteiros urbanos', region: 'Plano Piloto', mono: 'CE', bg: '#8c2f4f', img: 'catedral', x: 195, y: 360, desc: 'Guias que contam a história da arquitetura modernista de Brasília em caminhadas ao entardecer.' },
  p9: { name: 'Studio Respiro', type: 'Yoga e bem-estar', region: 'Noroeste', mono: 'SR', bg: '#2d3a47', img: null, x: 70, y: 150, desc: 'Estúdio de yoga e respiração com turmas para iniciantes e aulas ao ar livre.' },
  p10: { name: 'Torra Café', type: 'Cafeteria', region: 'Asa Norte', mono: 'TC', bg: '#4d2535', img: null, x: 180, y: 190, desc: 'Cafeteria de torra própria, com grãos de pequenos produtores e mesas para ficar.' }
};
export const EVENTS = [
  { id: 'e1', title: 'Oficina de Cerâmica', cats: ['arte'], partner: 'p1', region: 'Lago Sul', dk: '2026-12-05', dow: 'Sáb', dowL: 'Sábado', day: 5, time: '15h', end: '18h', price: 85, cap: 12, left: 7, img: 'ceramica', disc: 0.15,
    short: 'Uma tarde para experimentar algo novo, desenvolver a criatividade e conhecer pessoas em um ambiente acolhedor.',
    desc: 'Com orientação das ceramistas do ateliê, você aprende técnicas básicas de modelagem manual e cria sua própria peça, do zero, em uma turma pequena. Não é preciso experiência: a proposta é desacelerar, sujar as mãos e trocar ideias com quem também quis sair da rotina.',
    incl: ['Argila, ferramentas e avental', 'Queima da peça, com retirada em até 15 dias', 'Café e água durante a oficina'],
    cond: ['A partir de 16 anos', 'Use roupas que possam sujar', 'Chegue com 10 minutos de antecedência', 'Cancelamento gratuito até 48h antes'],
    perk: '15% de desconto no ingresso e um avental AFORA de brinde.' },
  { id: 'e2', title: 'Jantar Harmonizado', cats: ['gastronomia', 'especiais'], partner: 'p2', region: 'Lago Sul', dk: '2026-12-05', dow: 'Sáb', dowL: 'Sábado', day: 5, time: '20h', end: '23h', price: 220, cap: 20, left: 9, img: 'vinho',
    short: 'Uma noite de sabores e encontros com vista para o lago. Menu em quatro tempos harmonizado com vinhos.',
    desc: 'O chef conduz a mesa por quatro pratos autorais com ingredientes do Cerrado, cada um acompanhado de um vinho escolhido pela sommelière da casa. As mesas são compartilhadas, para que a conversa aconteça naturalmente entre quem chega sozinho, em dupla ou em grupo.',
    incl: ['Menu completo em quatro tempos', 'Harmonização com quatro rótulos', 'Água e café ao final'],
    cond: ['Proibido para menores de 18 anos', 'Informe restrições alimentares após a compra', 'Cancelamento gratuito até 72h antes'],
    perk: 'Taça de espumante de boas-vindas.' },
  { id: 'e3', title: 'Sunset Sessions', cats: ['musica', 'encontros'], partner: 'p3', region: 'Lago Norte', dk: '2026-12-06', dow: 'Dom', dowL: 'Domingo', day: 6, time: '17h', end: '20h', price: 60, cap: 80, left: 34, img: 'sunset',
    short: 'Música ao vivo, pôr do sol no Paranoá e gente nova para conhecer.',
    desc: 'Um fim de tarde com DJ set e participação de músicos locais, num deck à beira do lago. Chegue cedo para pegar o melhor do céu e fique para a conversa depois que a luz cai.',
    incl: ['Entrada para o deck', 'Um drink de boas-vindas, com ou sem álcool'],
    cond: ['Livre; menores de 16 acompanhados', 'Evento ao ar livre, sujeito ao clima', 'Cancelamento gratuito até 24h antes'],
    perk: 'Pré-venda e fila exclusiva na entrada.' },
  { id: 'e4', title: 'Degustação de Vinhos', cats: ['gastronomia'], partner: 'p4', region: 'Asa Sul', dk: '2026-12-10', dow: 'Qui', dowL: 'Quinta-feira', day: 10, time: '19h', end: '21h', price: 140, cap: 16, left: 4, img: 'vinhos',
    short: 'Seis rótulos, um sommelier e uma mesa de pessoas curiosas.',
    desc: 'Uma introdução descomplicada ao mundo do vinho: como observar, sentir e descrever o que está na taça. A degustação passa por seis rótulos de regiões diferentes, acompanhados de uma tábua de queijos.',
    incl: ['Seis rótulos para degustação', 'Tábua de queijos e pães', 'Material de apoio'],
    cond: ['Proibido para menores de 18 anos', 'Cancelamento gratuito até 48h antes'],
    perk: '10% de desconto em garrafas no dia do evento.' },
  { id: 'e5', title: 'Roda de Conversa: Recomeços', cats: ['encontros'], partner: 'p5', region: 'Asa Norte', dk: '2026-12-09', dow: 'Qua', dowL: 'Quarta-feira', day: 9, time: '19h30', end: '21h', price: 35, cap: 25, left: 11, img: 'roda',
    short: 'Uma noite de escuta e troca entre desconhecidos, com mediação e café.',
    desc: 'Um encontro mediado para conversar sobre começar de novo: de cidade, de trabalho, de hábitos. Sem palestra e sem pressão para falar. Você participa do jeito que se sentir confortável.',
    incl: ['Mediação', 'Café e bolo da casa'],
    cond: ['A partir de 18 anos', 'Cancelamento gratuito até 24h antes'],
    perk: 'Livro do clube de leitura com 20% de desconto.' },
  { id: 'e6', title: 'Show Acústico', cats: ['musica'], partner: 'p6', region: 'Sudoeste', dk: '2026-12-11', dow: 'Sex', dowL: 'Sexta-feira', day: 11, time: '21h', end: '23h', price: 70, cap: 60, left: 0, img: 'show',
    short: 'Voz, violão e um palco pequeno o suficiente para ouvir cada detalhe.',
    desc: 'Uma noite com artistas independentes de Brasília em formato acústico, para um público reduzido. Mesas próximas ao palco e cardápio de petiscos da casa.',
    incl: ['Entrada para o show'],
    cond: ['A partir de 18 anos', 'Consumação não inclusa'],
    perk: '' },
  { id: 'e7', title: 'Piquenique no Parque', cats: ['arlivre', 'bemestar'], partner: 'p7', region: 'Asa Sul', dk: '2026-12-06', dow: 'Dom', dowL: 'Domingo', day: 6, time: '9h', end: '12h', price: 45, cap: 30, left: 18, img: 'piquenique',
    short: 'Manhã de sol, cesta montada por produtores locais e uma toalha para dividir.',
    desc: 'A AFORA prepara o espaço e você só precisa chegar. Cada pessoa recebe uma cesta individual, e a manhã tem alongamento leve no início e jogos de tabuleiro para quem quiser se enturmar.',
    incl: ['Cesta individual de piquenique', 'Alongamento guiado', 'Toalhas e almofadas'],
    cond: ['Livre para todas as idades', 'Sujeito ao clima; remarcação em caso de chuva'],
    perk: 'Item surpresa na cesta.' },
  { id: 'e8', title: 'Brasília ao Entardecer', cats: ['especiais', 'arlivre'], partner: 'p8', region: 'Eixo Monumental', dk: '2026-12-12', dow: 'Sáb', dowL: 'Sábado', day: 12, time: '17h', end: '19h30', price: 50, cap: 20, left: 13, img: 'catedral',
    short: 'Uma caminhada guiada pela arquitetura modernista na hora mais bonita do dia.',
    desc: 'Um percurso a pé pelo Eixo Monumental com guias que contam histórias da construção da cidade. O roteiro termina ao pôr do sol, com tempo livre para fotos e conversa.',
    incl: ['Guia especializado', 'Água e kit de lanche'],
    cond: ['Livre para todas as idades', 'Use calçados confortáveis', 'Percurso de cerca de 3 km'],
    perk: 'Grupo exclusivo de assinantes com saída antecipada.' }
];
export const BENEFITS = [
  { id: 'b1', partner: 'p10', title: 'Café coado em dobro', desc: 'Peça um café coado e ganhe o segundo para quem estiver com você.', type: 'cupom', who: 'todos', valid: '31 dez 2026', cond: ['Segunda a sexta, das 8h às 18h', '1 resgate por pessoa', 'Não cumulativo com outras promoções'], code: 'TORRA2X1' },
  { id: 'b2', partner: 'p1', title: '15% na Oficina de Cerâmica', desc: 'Desconto aplicado na compra do ingresso pelo app, mais um avental AFORA de brinde.', type: 'desconto', who: 'assinantes', valid: '31 jan 2027', cond: ['Aplicado no pagamento do ingresso', '1 ingresso com desconto por mês', 'Sujeito à disponibilidade de vagas'], code: 'TERRA15' },
  { id: 'b3', partner: 'p5', title: '10% em livros', desc: 'Desconto em qualquer livro da casa ao apresentar o cupom no caixa.', type: 'desconto', who: 'todos', valid: '15 jan 2027', cond: ['Exceto lançamentos da semana', '1 uso por pessoa'], code: 'CERRADO10' },
  { id: 'b4', partner: 'p2', title: 'Espumante de boas-vindas', desc: 'Uma taça de espumante por pessoa em jantares à la carte.', type: 'brinde', who: 'assinantes', valid: '31 dez 2026', cond: ['Para maiores de 18 anos', 'Terça a quinta-feira', 'Reserva prévia necessária'], code: 'OSTERIA' },
  { id: 'b5', partner: 'p9', title: 'Aula experimental gratuita', desc: 'Primeira aula de yoga ou respiração sem custo para quem nunca praticou no estúdio.', type: 'experiencia', who: 'todos', valid: '28 fev 2027', cond: ['Agendamento prévio com o estúdio', '1 aula por pessoa'], code: 'RESPIRO' },
  { id: 'b6', partner: 'p3', title: 'Pré-venda do Sunset Sessions', desc: 'Acesso aos ingressos 48h antes da abertura geral, com fila exclusiva no dia.', type: 'experiencia', who: 'assinantes', valid: '6 dez 2026', cond: ['Sujeito à lotação', 'Ingresso cobrado à parte'], code: 'SUNSETPRE' },
  { id: 'b7', partner: 'p4', title: 'Kit degustação de brinde', desc: 'Na compra de duas garrafas, leve um kit com três taças de degustação.', type: 'brinde', who: 'assinantes', valid: '31 dez 2026', cond: ['Enquanto durarem os estoques', '1 kit por CPF'], code: 'ADEGAKIT' },
  { id: 'b8', partner: 'p7', title: 'R$ 15 off na cesta de piquenique', desc: 'Desconto em qualquer cesta montada pelo empório.', type: 'cupom', who: 'todos', valid: '31 jan 2027', cond: ['Encomenda com 24h de antecedência', 'Pedido mínimo de R$ 80'], code: 'SOMBRA15' }
];
export const BTYPES = { cupom: 'Cupom', desconto: 'Desconto', brinde: 'Brinde', experiencia: 'Experiência exclusiva' };
export const CABINES = [
  { id: 'c1', title: 'Cabine AFORA · Asa Sul', x: 120, y: 560 }, { id: 'c2', title: 'Cabine AFORA · Asa Norte', x: 100, y: 315 }, { id: 'c3', title: 'Cabine AFORA · Lago Sul', x: 365, y: 545 }
];
export const INVITES = [
  { eventId: 'e3', extra: 'Quem atendeu a ligação ganha drink de boas-vindas em dobro.' },
  { eventId: 'e7', extra: 'Cesta com um item surpresa do empório parceiro.' },
  { eventId: 'e1', extra: 'Avental AFORA de brinde para quem chegar com o bilhete.' }
];
export const MOODS = [
  { cat: 'arte', label: 'Algo com as mãos', bg: '#8c2f4f', fg: '#eee0d1' },
  { cat: 'gastronomia', label: 'Comer e brindar', bg: '#4d2535', fg: '#eee0d1' },
  { cat: 'musica', label: 'Música ao vivo', bg: '#2d3a47', fg: '#eee0d1' },
  { cat: 'bemestar', label: 'Desacelerar', bg: '#c0d58f', fg: '#2d3a47' },
  { cat: 'arlivre', label: 'Ficar ao ar livre', bg: '#a9b7c6', fg: '#2d3a47' },
  { cat: 'encontros', label: 'Conhecer gente nova', bg: '#e2cfb9', fg: '#4d2535' }
];
export const FAQ = [
  { q: 'Preciso ser assinante para comprar ingressos?', a: 'Não. Qualquer pessoa pode comprar ingressos avulsos. A assinatura é opcional e oferece benefícios extras.' },
  { q: 'Como uso meu ingresso?', a: 'Cada ingresso tem um QR Code individual, liberado após a confirmação do pagamento. Apresente-o na entrada da experiência.' },
  { q: 'Posso cancelar uma compra?', a: 'Cada experiência informa o prazo de cancelamento em “Condições de participação”, na página de detalhes.' },
  { q: 'Como cancelo a assinatura?', a: 'Em Perfil › Minha assinatura. Não há multa, e os benefícios seguem ativos até o fim do ciclo pago.' },
  { q: 'O que é o ALÔ, AFORA?', a: 'É a campanha das cabines telefônicas AFORA. Toda semana o telefone toca com convites para o fim de semana.' }
];
export const USER = { x: 140, y: 420 };
export const ALO_CODE = 'ALO-0612';
export const mCpf = v => { const d = v.replace(/\D/g, '').slice(0, 11); return d.replace(/(\d{3})(\d)/, '$1.$2').replace(/(\d{3})(\d)/, '$1.$2').replace(/(\d{3})(\d{1,2})$/, '$1-$2'); };
export const mPhone = v => { const d = v.replace(/\D/g, '').slice(0, 11); if (d.length <= 2) return d; if (d.length <= 7) return `(${d.slice(0, 2)}) ${d.slice(2)}`; return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`; };
export const mCard = v => v.replace(/\D/g, '').slice(0, 16).replace(/(\d{4})(?=\d)/g, '$1 ');
export const mExp = v => { const d = v.replace(/\D/g, '').slice(0, 4); return d.length > 2 ? d.slice(0, 2) + '/' + d.slice(2) : d; };

