# Protótipo · Cupom na PDP (responsivo)

Protótipo estático (HTML + CSS + JS, sem build) para teste de usabilidade **não assistido**: a pessoa
faz o teste sozinha, sem moderação.
Publicado em https://wilsoniwano.github.io/teste-nike/ (endereço neutro, para não dar a dica do
cupom; o antigo, `/cupom-pdp/`, redireciona para cá).

Figma: arquivo "Consideração", seção "Teste a/b de aplicação de cupons na PDP" (nó `4684:20004`).
Layout mobile até 1023px (o Figma tem 360px; entre 720 e 1023px o conteúdo fica centralizado em 720px)
e desktop a partir de 1024px, travado em 1024px de largura e centralizado em telas maiores. A fonte Helvetica Now é substituída por Helvetica Neue/Arial.

## Fluxo

1. **Instruções**: cenário e tarefa ("comprar o Tênis Nike Vomero Plus pagando o **menor preço possível**", com "menor preço possível"
   em negrito, sem citar tamanho nem cupom).
2. **PDP**: o que funciona:
   - **Checkbox do cupom** ("Aplicar cupom ULTIMAS30"): marca e desmarca. Marcado mostra
     "Cupom ULTIMAS30 aplicado" e "R$ 778,04 no Pix com ULTIMAS30".
   - **Cores**: 6 miniaturas trocam a foto. No mobile ficam num carrossel de uma fileira (96px), com
     rolagem lateral (em 375px cabem 3 e um pedaço da 4ª; a partir de 720px cabem as 6); no desktop,
     fileiras de 4 (72px). Só a **azul** (a 4ª) tem a etiqueta verde e é elegível ao cupom. A PDP abre na laranja, sem cupom: o
     componente do cupom só aparece quando a pessoa escolhe a azul. O teste mede se a pessoa
     identifica a etiqueta nas miniaturas.
     Trocar a cor simula o carregamento de outra página: um overlay branco com o texto
     "Carregando..." cobre a tela por 0,7s e a PDP volta no topo da página. No mobile, o carrossel volta ao
     início, rolando só o necessário para a cor escolhida aparecer. Cliques durante o carregamento
     são ignorados.
   - **Etiqueta verde** da miniatura azul: só visual, sem dica. Clicar nela escolhe a cor azul.
   - **Tamanhos**: escolhe um tamanho disponível (42 e 44 estão esgotados).
   - **Adicionar ao carrinho**: sem tamanho, mostra o erro "Selecione um tamanho"; com tamanho, vai
     para o carrinho.
   - Todo o resto (cabeçalho, galeria, favorito, compartilhar, sanfonas) é inerte.
3. **Carrinho**: mostra cor, tamanho e o total. Com o cupom aplicado (marcado e cor elegível), mostra o
   desconto de R$ 370,50, total de R$ 864,49 e R$ 778,04 no Pix. Sem cupom: R$ 1.234,99 e R$ 1.111,49
   no Pix. "Continuar" leva ao fim; "Voltar para o produto" volta para a PDP com as escolhas mantidas.
4. **Fim da tarefa**: "Reiniciar protótipo" volta para as instruções e limpa o registro.

## Rodar

```bash
python3 -m http.server 8765
```

Abra `http://localhost:8765`.

## Para a análise

Os eventos do teste ficam em `window.prototipoEventos` e no console do navegador, com os segundos
desde "Começar":

| Evento | Quando |
|---|---|
| `inicio` | clicou em Começar |
| `marcou_cupom` / `desmarcou_cupom` | clicou no checkbox do cupom (`cor`) |
| `escolheu_cor` | trocou a cor (`cor`, `elegivel`, `cupom_marcado`) |
| `escolheu_tamanho` | escolheu um tamanho (`tamanho`) |
| `tentou_adicionar_sem_tamanho` | clicou em Adicionar ao carrinho sem tamanho |
| `adicionou_ao_carrinho` | foi para o carrinho (resumo da compra) |
| `voltou_ao_produto` | voltou do carrinho para a PDP (resumo da compra) |
| `concluiu` | clicou em Continuar no carrinho (resumo da compra) |

O resumo da compra tem `cor`, `cor_elegivel`, `tamanho`, `cupom_marcado`, `cupom_aplicado` e
`preco_pix`. Para a análise, o que importa é `cupom_aplicado` em `concluiu`: a pessoa pode ter marcado o
cupom e depois trocado para outra cor, que não é elegível. Os eventos `escolheu_cor` mostram em que
ordem a pessoa olhou as cores e quanto tempo levou até chegar na azul.

## Gravação (Microsoft Clarity)

O protótipo grava as sessões no Microsoft Clarity (projeto `znxgxog5sj`), em
https://clarity.microsoft.com. Cada evento da tabela acima também vai para o Clarity como evento
personalizado, então dá para filtrar as gravações por ele (ex.: sessões com `concluiu`). No fim da
tarefa, a sessão ganha as tags `cupom_aplicado` (`sim`/`nao`), `cor` e `tamanho`.

- As gravações aparecem no painel cerca de 30 minutos a 2 horas depois da sessão.
- Bloqueadores de anúncio podem impedir o Clarity de carregar; o protótipo funciona igual, só
  não grava.
- Quem reinicia o protótipo continua na mesma sessão do Clarity.

## Decisões

Escolhas já feitas para este protótipo, que valem mesmo se o Figma disser outra coisa:

- O endereço é `/teste-nike/`, e não `/cupom-pdp/`, para não dar a dica ao compartilhar o link
  (decidido em 04/12/2026). A pasta `cupom-pdp/` da página ficou só com um redirecionamento.
- O título da página é "Teste de usabilidade - Nike", sem citar o cupom, para não dar a dica ao
  compartilhar o link (decidido em 04/12/2026).
- A tarefa não cita tamanho (decidido em 04/12/2026): a pessoa escolhe qualquer um disponível.
  O tamanho escolhido fica em `tamanho` no resumo da compra.
- Tamanhos: o Figma tem "38, 37, 40, 41 / 42 (esgotado), 43, 43 (esgotado), 45 / 46". Usamos
  37, 38, 40, 41, 42 (esgotado), 43, 44 (esgotado), 45, 46, para corrigir a ordem e o 43 duplicado.
- Trocar a cor simula um recarregamento e volta a página para o topo (decidido em 04/12/2026). O
  cupom marcado e o tamanho escolhido continuam iguais depois do recarregamento. Para mudar a
  duração, altere `TEMPO_RECARREGAR` no `app.js`. O carregamento é um overlay com "Carregando...".
- No mobile, as cores ficam num carrossel de uma fileira, e não em 2 fileiras de 3 (decidido em
  04/12/2026). A posição do carrossel se mantém ao marcar o cupom ou escolher um tamanho.
- Desktop travado em 1024px, com só uma miniatura na galeria (a da cor escolhida; as 5 do Figma eram a
  mesma foto repetida) e com as miniaturas das cores em 72px. A etiqueta continua com 18px, a 6px do canto (decidido em 04/12/2026).
- 6 cores, só a azul com a etiqueta, e a PDP começa na laranja (decidido em 04/12/2026). Para trocar a
  cor com etiqueta, mude `elegivel` em `CORES`, no `app.js`.
- Laranja, amarelo e verde vêm do Figma. Azul (059241-18), preto (059241-ID) e verde-limão
  (059241-0L) são fotos da busca "vomero plus" do nike.com.br, a pedido do Wilson.
- O cupom marcado continua marcado ao trocar de cor: some nas cores sem etiqueta e volta aplicado na
  azul.
- A foto grande da cor verde não existe no Figma: usamos a mesma imagem da miniatura.
- A etiqueta não tem dica (tooltip): ela é só visual, como no Figma (decidido em 04/12/2026).
- Não estão no Figma e foram criados no padrão do site: o erro de tamanho, o
  tamanho selecionado (borda preta) e a tela do carrinho (sem campo de cupom).
- Teste não assistido: sem "Pense em voz alta" e sem "avise a pessoa que está conduzindo o teste"
  (decidido em 04/12/2026). A tela final diz "Obrigado! Você concluiu a tarefa."
- O protótipo usa o Microsoft Clarity para gravar as sessões, a pedido do Wilson (04/12/2026). É a
  única chamada externa.
- Nomes das cores no carrinho (Laranja, Amarelo, Verde, Azul, Preto, Verde-limão) foram inventados.
- O desktop mantém do Figma a migalha "Feminino › Roupas › Tops" e a descrição do top Nike Swoosh,
  que não combinam com o tênis.
