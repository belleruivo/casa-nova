/*
  Tudo o que a Isabelle e a Regina precisam preencher fica neste arquivo.

  Qualquer valor entre [colchetes] é um lembrete. Enquanto sobrar algum,
  o site mostra uma faixa amarela no topo listando o que falta.
  Quando tudo estiver preenchido, a faixa some sozinha.
*/
window.CONFIG = {
  nomes: ['Isabelle', 'Regina'],

  // Opcional. Se o chá for virtual ou ainda não tiver data, deixe vazio e a linha some do site.
  evento: { data: '', horario: '', local: '' },

  // Duas ou três frases de vocês, na voz de vocês: como se conheceram, o que esse começo significa.
  // Aparece em destaque na seção da história. Deixe entre colchetes para esconder.
  historia: {
    sobreNos: '[ESCREVAM 2 OU 3 FRASES SOBRE VOCÊS: COMO SE CONHECERAM, O QUE ESSE COMEÇO SIGNIFICA]'
  },

  // WhatsApp de vocês, só dígitos, com 55 e DDD. O primeiro da lista recebe as mensagens automáticas.
  whatsapp: [
    { nome: 'Isabelle', numero: '5511975813773' },
    { nome: 'Regina', numero: '5511982972461' }
  ],

  pix: {
    // Use chave aleatória, e-mail ou telefone. Evite CPF, porque o site é público.
    chave: 'isabelleruivosantos@gmail.com',
    // Nome de quem recebe, como aparece no banco. O app do convidado mostra esse nome antes de pagar.
    recebedor: 'Isabelle Ruivo dos Santos',
    // Só aparece dentro do código Pix. Sem acento, até 15 letras.
    cidade: 'SAO PAULO'
  },

  // Banco das reservas. Deixe entre colchetes para usar o modo demonstração.
  // A chave é a "publishable" (ou "anon"). Nunca coloque a "secret" ou "service_role" aqui.
  supabase: {
    url: 'https://rzqtqxiemvhsowdrktfp.supabase.co',
    chave: 'sb_publishable_T-0Lav8ASTAad_wuHiVqVg_XoUPeAhn'
  },

  // Fotos: coloque os arquivos na pasta fotos/ com estes nomes (ou troque os nomes aqui).
  fotos: {
    capa: { src: 'fotos/capa.jpg', alt: 'Isabelle e Regina sorrindo, abraçadas, sob luzinhas', legenda: '' },
    historia: [
      { src: 'fotos/historia-1.jpg', alt: 'Isabelle e Regina mostrando as alianças de noivado', legenda: '' },
      { src: 'fotos/historia-2.jpg', alt: 'Isabelle e Regina se beijando em frente a uma igreja de pedra', legenda: '' },
      { src: 'fotos/historia-3.jpg', alt: 'Isabelle e Regina abraçadas, tirando uma selfie no espelho', legenda: '' }
    ]
  }
};
