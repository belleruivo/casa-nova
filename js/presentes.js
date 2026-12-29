/*
  Lista de presentes. Para mudar a lista, edite este arquivo.

  Não há preço em nenhum item de propósito.
  custo (1 a 4): só serve para ordenar, do mais barato ao mais caro. Não aparece no site.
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
  function p(id, comodo, nome, custo, icone, opcoes) {
    var o = opcoes || {};
    return { id: id, comodo: comodo, nome: nome, custo: custo, icone: icone, qtd: o.ilimitado ? 99 : o.qtd || 1, ilimitado: !!o.ilimitado, inclui: o.inclui || '', grande: !!o.grande };
  }

  window.PRESENTES = [
    // Cozinha
    p('temperos', 'cozinha', 'Porta-temperos, saleiro e açucareiro', 1, 'tempero'),
    p('organizador-pia', 'cozinha', 'Organizador de pia', 1, 'esponja', { inclui: 'Porta-detergente e porta-esponja' }),
    p('kit-preparo', 'cozinha', 'Kit de preparo', 1, 'ralador', { inclui: 'Ralador, peneira, descascador e medidores, em cinza' }),
    p('kit-utensilios', 'cozinha', 'Kit de utensílios', 1, 'concha', { inclui: 'Espátula, concha, escumadeira, pegador de macarrão, fouet, colher de pau e abridores, em cinza' }),
    p('forma-bolo', 'cozinha', 'Formas de bolo e pudim', 1, 'forma'),
    p('xicaras-canecas', 'cozinha', 'Xícaras e canecas', 1, 'xicara'),
    p('jogo-copos', 'cozinha', 'Jogo de copos', 1, 'copo'),
    p('tupperware', 'cozinha', 'Potes tipo Tupperware', 1, 'pote', { inclui: 'Para marmita e sobras na geladeira' }),
    p('ramequins', 'cozinha', 'Kit de ramequins', 1, 'ramequim', { inclui: 'Potinhos para petisco, de porcelana branca' }),
    p('jarra', 'cozinha', 'Jarra de água e suco', 2, 'jarra', { inclui: 'De preferência de vidro' }),
    p('potes-mantimentos', 'cozinha', 'Potes para mantimentos', 2, 'pote', { inclui: 'Conjunto de potes com tampa, de preferência transparentes (de vidro, quando der)' }),
    p('escorredor-louca', 'cozinha', 'Escorredor de louça', 2, 'escorredor'),
    p('assadeiras', 'cozinha', 'Assadeiras', 2, 'assadeira'),
    p('travessas-saladeira', 'cozinha', 'Travessas e saladeira', 2, 'travessa', { inclui: 'Para servir à mesa' }),
    p('lixeira-cozinha', 'cozinha', 'Lixeira de cozinha', 2, 'lixeira'),
    p('garrafa-termica', 'cozinha', 'Garrafa térmica', 2, 'garrafa', { inclui: 'Para o café' }),
    p('jogo-facas', 'cozinha', 'Jogo de facas e tábua de corte', 2, 'faca', { inclui: 'Tábua de corte de polietileno' }),
    p('frigideiras', 'cozinha', 'Frigideiras', 2, 'frigideira'),
    p('jogo-pratos', 'cozinha', 'Jogo de pratos', 2, 'prato', { inclui: 'Pratos rasos e fundos' }),
    p('jogo-talheres', 'cozinha', 'Jogo de talheres', 2, 'talher', { inclui: 'De inox, com o cabo também de inox (sem plástico)' }),
    p('jogo-panelas', 'cozinha', 'Jogo de panelas', 3, 'panela'),
    p('liquidificador', 'cozinha', 'Liquidificador', 3, 'liquidificador'),
    p('churrasqueira', 'cozinha', 'Churrasqueira elétrica', 3, 'churrasqueira', { grande: true }),
    p('purificador-agua', 'cozinha', 'Purificador de água', 4, 'purificador', { grande: true }),
    p('microondas', 'cozinha', 'Micro-ondas', 4, 'microondas', { grande: true }),

    // Limpeza e lavanderia
    p('panos-prato', 'limpeza', 'Panos de prato', 1, 'pano', { ilimitado: true }),
    p('panos-chao', 'limpeza', 'Panos de chão', 1, 'pano', { ilimitado: true }),
    p('bacia', 'limpeza', 'Bacia plástica', 1, 'bacia'),
    p('tapete-entrada', 'limpeza', 'Tapete de entrada', 2, 'tapete'),
    p('kit-limpeza', 'limpeza', 'Kit de limpeza', 2, 'balde', { inclui: 'Vassoura, pá de lixo, balde e escova de limpeza' }),
    p('tabua-passar', 'limpeza', 'Tábua de passar roupa', 2, 'tabuaPassar'),
    p('ferro-passar', 'limpeza', 'Ferro de passar', 3, 'ferro'),
    p('aspirador', 'limpeza', 'Aspirador de pó', 4, 'aspirador', { grande: true }),

    // Sala e jantar
    p('extensao', 'sala', 'Extensão e filtro de linha', 1, 'extensao', { ilimitado: true }),
    p('banquinho', 'sala', 'Escada pequena (banquinho)', 2, 'banquinho'),
    p('kit-ferramentas', 'sala', 'Kit de ferramentas básico', 2, 'ferramentas', { inclui: 'Martelo, chaves de fenda, alicate e trena' }),
    p('cortinas', 'sala', 'Cortina blackout', 3, 'cortina'),
    p('ventilador', 'sala', 'Ventilador de coluna', 3, 'ventilador', { grande: true }),
    p('mesa-jantar', 'sala', 'Mesa de jantar com cadeiras', 4, 'mesa', { grande: true }),
    p('sofa', 'sala', 'Sofá de 2 lugares', 4, 'sofa', { grande: true }),

    // Quarto
    p('organizador-gavetas', 'quarto', 'Organizador de gavetas', 1, 'gavetas'),
    p('jogo-cama', 'quarto', 'Jogo de cama de casal', 3, 'cama', { inclui: 'Lençol e fronha, na cor branca' }),
    p('edredom', 'quarto', 'Edredom ou cobertor de casal', 3, 'edredom', { inclui: 'Em cores neutras' }),

    // Banheiro
    p('organizador-banheiro', 'banheiro', 'Cesto e organizador de banheiro', 1, 'cesto'),
    p('tapete-banheiro', 'banheiro', 'Tapete de banheiro', 1, 'tapete'),
    p('toalheiro', 'banheiro', 'Toalheiro', 2, 'toalheiro'),
    p('kit-banheiro', 'banheiro', 'Kit de banheiro', 2, 'escovaSanitaria', { inclui: 'Escova sanitária, porta-sabonete líquido, porta-escovas de dente e suporte para papel higiênico' }),
    p('toalhas', 'banheiro', 'Kit de toalhas', 2, 'toalha', { ilimitado: true, inclui: 'Toalhas de banho e de rosto' })
  ];
})();
