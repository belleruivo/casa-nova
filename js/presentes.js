/*
  Lista de presentes. Para mudar a lista, edite este arquivo.

  Não há preço em nenhum item de propósito.
  nivel (1 a 4): só serve para ordenar. 1 = indispensável no cômodo, aparece primeiro. Dentro do mesmo nível vale a ordem desta lista. Não aparece no site.
  icone: desenho usado na miniatura (nomes em js/icones.js).
  ilimitado: true deixa qualquer número de pessoas dar o item (ele nunca fica "Reservado").
  qtd: limite de pessoas, para quando você quiser um número exato (padrão 1).
  grande: true mostra o atalho "ajude com um valor no Pix" no cartão.

  Depois de mudar ids ou quantidades, rode "npm run seed" e cole o arquivo
  supabase/seed-presentes.sql no SQL Editor do Supabase (ver README).
*/
window.COMODOS = [
  { id: 'cozinha', nome: 'Cozinha' },
  { id: 'limpeza', nome: 'Limpeza e lavanderia' },
  { id: 'sala', nome: 'Sala e jantar' },
  { id: 'quarto', nome: 'Quarto' },
  { id: 'banheiro', nome: 'Banheiro' }
];

(function () {
  function p(id, comodo, nome, nivel, icone, opcoes) {
    var o = opcoes || {};
    return { id: id, comodo: comodo, nome: nome, nivel: nivel, icone: icone, qtd: o.ilimitado ? 99 : o.qtd || 1, ilimitado: !!o.ilimitado, inclui: o.inclui || '', grande: !!o.grande };
  }

  window.PRESENTES = [
    // Cozinha
    p('jogo-panelas', 'cozinha', 'Jogo de panelas', 1, 'panela'),
    p('jogo-pratos', 'cozinha', 'Jogo de pratos', 1, 'prato', { inclui: 'Pratos rasos e fundos' }),
    p('jogo-talheres', 'cozinha', 'Jogo de talheres', 1, 'talher', { inclui: 'De inox, com o cabo também de inox (sem plástico)' }),
    p('jogo-copos', 'cozinha', 'Jogo de copos', 1, 'copo'),
    p('frigideiras', 'cozinha', 'Frigideiras', 1, 'frigideira'),
    p('kit-utensilios', 'cozinha', 'Kit de utensílios', 1, 'concha', { inclui: 'Espátula, concha, escumadeira, pegador de macarrão, fouet, colher de pau e abridores, em cinza' }),
    p('jogo-facas', 'cozinha', 'Jogo de facas e tábua de corte', 1, 'faca', { inclui: 'Tábua de corte de polietileno' }),
    p('escorredor-louca', 'cozinha', 'Escorredor de louça', 1, 'escorredor'),
    p('lixeira-cozinha', 'cozinha', 'Lixeira de cozinha', 1, 'lixeira'),
    p('xicaras-canecas', 'cozinha', 'Xícaras e canecas', 2, 'xicara'),
    p('assadeiras', 'cozinha', 'Assadeiras', 2, 'assadeira'),
    p('tupperware', 'cozinha', 'Potes tipo Tupperware', 2, 'pote', { inclui: 'Os coloridos, com o nome escrito (arroz, feijão, café...), para mantimentos' }),
    p('potes-mantimentos', 'cozinha', 'Potes para marmita e sobras', 2, 'pote', { inclui: 'De preferência transparentes (de vidro, quando der)' }),
    p('jarra', 'cozinha', 'Jarra de água e suco', 2, 'jarra', { inclui: 'De preferência de vidro' }),
    p('liquidificador', 'cozinha', 'Liquidificador', 2, 'liquidificador'),
    p('microondas', 'cozinha', 'Micro-ondas', 2, 'microondas', { grande: true }),
    p('garrafa-termica', 'cozinha', 'Garrafa térmica', 2, 'garrafa', { inclui: 'Para o café' }),
    p('kit-preparo', 'cozinha', 'Kit de preparo', 2, 'ralador', { inclui: 'Ralador, peneira, descascador e medidores, em cinza' }),
    p('travessas-saladeira', 'cozinha', 'Travessas e saladeira', 2, 'travessa', { inclui: 'Para servir à mesa' }),
    p('organizador-pia', 'cozinha', 'Organizador de pia', 3, 'esponja', { inclui: 'Porta-detergente e porta-esponja' }),
    p('temperos', 'cozinha', 'Porta-temperos, saleiro e açucareiro', 3, 'tempero'),
    p('purificador-agua', 'cozinha', 'Purificador de água', 3, 'purificador', { grande: true }),
    p('ramequins', 'cozinha', 'Kit de ramequins', 3, 'ramequim', { inclui: 'Potinhos para petisco, de porcelana branca' }),
    p('forma-bolo', 'cozinha', 'Formas de bolo e pudim', 3, 'forma'),
    p('churrasqueira', 'cozinha', 'Churrasqueira elétrica', 4, 'churrasqueira', { grande: true }),

    // Limpeza e lavanderia
    p('kit-limpeza', 'limpeza', 'Kit de limpeza', 1, 'balde', { inclui: 'Vassoura, pá de lixo, balde e escova de limpeza' }),
    p('panos-chao', 'limpeza', 'Panos de chão', 1, 'pano', { ilimitado: true }),
    p('panos-prato', 'limpeza', 'Panos de prato', 1, 'pano', { ilimitado: true }),
    p('ferro-passar', 'limpeza', 'Ferro de passar', 2, 'ferro'),
    p('tabua-passar', 'limpeza', 'Tábua de passar roupa', 2, 'tabuaPassar'),
    p('aspirador', 'limpeza', 'Aspirador de pó', 2, 'aspirador', { grande: true }),
    p('bacia', 'limpeza', 'Bacia plástica', 2, 'bacia'),
    p('tapete-entrada', 'limpeza', 'Tapete de entrada', 3, 'tapete'),

    // Sala e jantar
    p('sofa', 'sala', 'Sofá de 2 lugares', 1, 'sofa', { grande: true }),
    p('mesa-jantar', 'sala', 'Mesa de jantar com cadeiras', 1, 'mesa', { grande: true }),
    p('extensao', 'sala', 'Extensão e filtro de linha', 1, 'extensao', { ilimitado: true }),
    p('cortinas', 'sala', 'Cortina blackout', 2, 'cortina'),
    p('ventilador', 'sala', 'Ventilador de coluna', 2, 'ventilador', { grande: true }),
    p('kit-ferramentas', 'sala', 'Kit de ferramentas básico', 3, 'ferramentas', { inclui: 'Martelo, chaves de fenda, alicate e trena' }),
    p('banquinho', 'sala', 'Escada pequena (banquinho)', 3, 'banquinho'),

    // Quarto
    p('jogo-cama', 'quarto', 'Jogo de cama de casal', 1, 'cama', { inclui: 'Lençol e fronha, na cor branca' }),
    p('edredom', 'quarto', 'Edredom ou cobertor de casal', 1, 'edredom', { inclui: 'Em cores neutras' }),
    p('organizador-gavetas', 'quarto', 'Organizador de gavetas', 2, 'gavetas'),

    // Banheiro
    p('tapete-banheiro', 'banheiro', 'Tapete de banheiro', 2, 'tapete'),
    p('toalheiro', 'banheiro', 'Toalheiro', 2, 'toalheiro'),
    p('organizador-banheiro', 'banheiro', 'Cesto e organizador de banheiro', 3, 'cesto')
  ];
})();
