# Site do chá de casa nova

Site simples, sem build. São só arquivos HTML, CSS e JavaScript. As fontes e as bibliotecas ficam dentro do projeto (pastas `fonts/` e `js/vendor/`), então o site não depende de nenhum serviço externo além do Supabase. As reservas ficam no Supabase (grátis) e o Pix é gerado no próprio navegador.

## O que você precisa preencher

Tudo fica em `js/config.js`. Enquanto sobrar algum valor entre `[colchetes]`, o site mostra uma faixa amarela no topo dizendo o que falta. Quando você terminar, a faixa some sozinha.

1. WhatsApp (lista com nome e número, só dígitos, com 55 e DDD).

Data, horário e local do chá são opcionais: deixe vazios se o chá for virtual.
2. Chave Pix e nome de quem recebe. Use uma **chave aleatória** ou e-mail. Evite CPF, porque o site é público.
3. Fotos na pasta `fotos/` (veja `fotos/LEIA-ME.txt`).
4. URL e chave publishable do Supabase (passo abaixo).

## Ver o site no seu computador

Abra o `index.html` no navegador. Sem Supabase configurado, o site roda em **modo demonstração**: as reservas ficam só no seu aparelho.

## Ligar as reservas de verdade (Supabase)

1. Crie um projeto em supabase.com.
2. Abra o **SQL Editor**, cole o conteúdo de `supabase/schema.sql` e rode.
3. Cole o conteúdo de `supabase/seed-presentes.sql` e rode. Esse arquivo cadastra os presentes e as quantidades.
4. Em **Project Settings > API Keys**, copie a **Project URL** e a chave **publishable**.
5. Cole as duas em `js/config.js`, em `supabase`. A URL termina em `.supabase.co`, sem `/rest/v1`.
6. **Nunca** cole a chave `secret` ou `service_role`.

Para ver quem reservou o quê, abra **Table Editor** e a tabela `reservas`. Só você vê isso. O público só vê quais presentes já foram reservados.

Se mudar a lista em `js/presentes.js`, rode `npm run seed` (precisa de Node) e cole o novo `seed-presentes.sql` no SQL Editor. As reservas existentes são mantidas.

## Publicar (Vercel)

1. Suba esta pasta para um repositório no GitHub.
2. Na Vercel, **Add New > Project**, escolha o repositório.
3. Em **Framework Preset** deixe **Other**. Não precisa de build command nem de variáveis.
4. Deploy. O link que sair é o que você manda para os convidados.

Cada vez que você editar um arquivo e enviar ao GitHub, a Vercel publica de novo.

## Atenção: o Supabase grátis pausa

Projetos grátis do Supabase pausam depois de cerca de 7 dias sem uso. Antes de divulgar o link, confira se o site carrega as reservas. Se pausar, é só clicar em **Restore** no painel.

## Testes

`npm test` confere o gerador de Pix (CRC e estrutura do código) e a lista de presentes.

## Mudar a lista

Edite `js/presentes.js`. Cada presente tem `id`, `comodo`, `nome`, `nivel` ( 1 a 4, 1 = indispensável, só ordena a lista), `qtd` (quantas pessoas podem dar o mesmo item) e `grande` (mostra o atalho do Pix). A lista não mostra preços.

## Ver a faixa de rascunho

A faixa amarela só aparece no seu computador (localhost ou arquivo aberto) ou se você abrir o site com `?rascunho` no final do endereço. Os convidados nunca a veem.
