/*
  Lista de presentes. Para mudar a lista, edite este arquivo.

  Não há preço em nenhum item de propósito.
  prioridade: 'alta' aparece primeiro, depois 'media'.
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
  function p(id, comodo, nome, prioridade, opcoes) {
    var o = opcoes || {};
    return { id: id, comodo: comodo, nome: nome, prioridade: prioridade, qtd: o.ilimitado ? 99 : o.qtd || 1, ilimitado: !!o.ilimitado, inclui: o.inclui || '', grande: !!o.grande };
  }

  window.PRESENTES = [
    // Cozinha
    p('jogo-panelas', 'cozinha', 'Jogo de panelas', 'alta'),
    p('frigideiras', 'cozinha', 'Frigideiras', 'alta'),
    p('jogo-pratos', 'cozinha', 'Jogo de pratos', 'alta', { inclui: 'Pratos rasos e fundos' }),
    p('jogo-talheres', 'cozinha', 'Jogo de talheres', 'alta', { inclui: 'De inox, com o cabo também de inox (sem plástico)' }),
    p('jogo-copos', 'cozinha', 'Jogo de copos', 'alta'),
    p('xicaras-canecas', 'cozinha', 'Xícaras e canecas', 'alta'),
    p('kit-utensilios', 'cozinha', 'Kit de utensílios', 'alta', { inclui: 'Espátula, concha, escumadeira, pegador de macarrão, fouet, colher de pau e abridores, em cinza' }),
    p('kit-preparo', 'cozinha', 'Kit de preparo', 'alta', { inclui: 'Ralador, peneira, descascador e medidores, em cinza' }),
    p('jogo-facas', 'cozinha', 'Jogo de facas e tábua de corte', 'alta', { inclui: 'Tábua de corte de polietileno' }),
    p('potes-mantimentos', 'cozinha', 'Potes para mantimentos', 'alta', { inclui: 'Conjunto de potes com tampa, de preferência transparentes (de vidro, quando der)' }),
    p('tupperware', 'cozinha', 'Potes tipo Tupperware', 'alta', { inclui: 'Para marmita e sobras na geladeira' }),
    p('escorredor-louca', 'cozinha', 'Escorredor de louça', 'alta'),
    p('assadeiras', 'cozinha', 'Assadeiras', 'alta'),
    p('forma-bolo', 'cozinha', 'Formas de bolo e pudim', 'media'),
    p('ramequins', 'cozinha', 'Kit de ramequins', 'media', { inclui: 'Potinhos para petisco, de porcelana branca' }),
    p('travessas-saladeira', 'cozinha', 'Travessas e saladeira', 'media', { inclui: 'Para servir à mesa' }),
    p('temperos', 'cozinha', 'Porta-temperos, saleiro e açucareiro', 'media'),
    p('organizador-pia', 'cozinha', 'Organizador de pia', 'media', { inclui: 'Porta-detergente e porta-esponja' }),
    p('lixeira-cozinha', 'cozinha', 'Lixeira de cozinha', 'alta'),
    p('jarra', 'cozinha', 'Jarra de água e suco', 'media', { inclui: 'De preferência de vidro' }),
    p('garrafa-termica', 'cozinha', 'Garrafa térmica', 'media', { inclui: 'Para o café' }),
    p('purificador-agua', 'cozinha', 'Purificador de água', 'media'),
    p('liquidificador', 'cozinha', 'Liquidificador', 'media'),
    p('churrasqueira', 'cozinha', 'Churrasqueira elétrica', 'media', { grande: true }),
    p('microondas', 'cozinha', 'Micro-ondas', 'media', { grande: true }),

    // Limpeza e lavanderia
    p('kit-limpeza', 'limpeza', 'Kit de limpeza', 'alta', { inclui: 'Vassoura, pá de lixo, balde e escova de limpeza' }),
    p('panos-prato', 'limpeza', 'Panos de prato', 'alta', { ilimitado: true }),
    p('panos-chao', 'limpeza', 'Panos de chão', 'alta', { ilimitado: true }),
    p('tapete-entrada', 'limpeza', 'Tapete de entrada', 'media'),
    p('bacia', 'limpeza', 'Bacia plástica', 'media'),
    p('ferro-passar', 'limpeza', 'Ferro de passar', 'media'),
    p('tabua-passar', 'limpeza', 'Tábua de passar roupa', 'media'),
    p('aspirador', 'limpeza', 'Aspirador de pó', 'media', { grande: true }),

    // Sala e jantar
    p('sofa', 'sala', 'Sofá', 'alta', { grande: true }),
    p('mesa-jantar', 'sala', 'Mesa de jantar com cadeiras', 'alta', { grande: true }),
    p('cortinas', 'sala', 'Cortinas', 'alta'),
    p('ventilador', 'sala', 'Ventilador de coluna', 'media', { grande: true }),
    p('kit-ferramentas', 'sala', 'Kit de ferramentas básico', 'media', { inclui: 'Martelo, chaves de fenda, alicate e trena' }),
    p('extensao', 'sala', 'Extensão e filtro de linha', 'media', { ilimitado: true }),
    p('banquinho', 'sala', 'Escada pequena (banquinho)', 'media'),

    // Quarto
    p('jogo-cama', 'quarto', 'Jogo de cama adicional', 'alta', { inclui: 'Lençol e fronha, na cor branca' }),
    p('travesseiros', 'quarto', 'Travesseiros', 'alta', { ilimitado: true }),
    p('edredom', 'quarto', 'Edredom ou cobertor', 'alta', { inclui: 'Em cores neutras' }),
    p('protetor-colchao', 'quarto', 'Protetor de colchão', 'media'),
    p('organizador-gavetas', 'quarto', 'Organizador de gavetas', 'media'),

    // Banheiro
    p('toalhas', 'banheiro', 'Kit de toalhas', 'alta', { ilimitado: true, inclui: 'Toalhas de banho e de rosto' }),
    p('tapete-banheiro', 'banheiro', 'Tapete de banheiro', 'alta'),
    p('toalheiro', 'banheiro', 'Toalheiro', 'media'),
    p('organizador-banheiro', 'banheiro', 'Cesto e organizador de banheiro', 'media'),
    p('kit-banheiro', 'banheiro', 'Kit de banheiro', 'alta', { inclui: 'Escova sanitária, porta-sabonete líquido, porta-escovas de dente e suporte para papel higiênico' }),
  ];
})();
