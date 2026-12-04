# Protótipo · Cupom na PDP (responsivo)

Protótipo estático (HTML + CSS + JS, sem build) para teste de usabilidade.
Publicado em https://wilsoniwano.github.io/cupom-pdp/

Figma: arquivo "Consideração", seção "Teste a/b de aplicação de cupons na PDP" (nó `4684:20004`).
Layout mobile até 1023px (o Figma tem 360px; entre 720 e 1023px o conteúdo fica centralizado em 720px)
e desktop a partir de 1024px. A fonte Helvetica Now é substituída por Helvetica Neue/Arial.

## Fluxo

1. **Instruções**: cenário e tarefa ("comprar no tamanho 41 pagando o menor preço possível").
2. **PDP**: o que funciona:
   - **Checkbox do cupom** ("Aplicar cupom ULTIMAS30"): marca e desmarca. Marcado mostra
     "Cupom ULTIMAS30 aplicado" e "R$ 778,04 no Pix com ULTIMAS30".
   - **Cores**: as 3 miniaturas trocam a foto. Laranja e verde são elegíveis (etiqueta verde);
     a amarela não é, e o cupom some da tela.
   - **Etiqueta verde** das miniaturas: abre a dica "Cupom ULTIMAS30 válido nesta cor". Fecha
     clicando nela de novo, fora dela ou com Esc.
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

## Para a moderação

Os eventos do teste ficam em `window.prototipoEventos` e no console do navegador, com os segundos
desde "Começar":

| Evento | Quando |
|---|---|
| `inicio` | clicou em Começar |
| `marcou_cupom` / `desmarcou_cupom` | clicou no checkbox do cupom (`cor`) |
| `escolheu_cor` | trocou a cor (`cor`, `elegivel`, `cupom_marcado`) |
| `abriu_dica_etiqueta` | abriu a dica da etiqueta verde (`cor`) |
| `escolheu_tamanho` | escolheu um tamanho (`tamanho`) |
| `tentou_adicionar_sem_tamanho` | clicou em Adicionar ao carrinho sem tamanho |
| `adicionou_ao_carrinho` | foi para o carrinho (resumo da compra) |
| `voltou_ao_produto` | voltou do carrinho para a PDP (resumo da compra) |
| `concluiu` | clicou em Continuar no carrinho (resumo da compra) |

O resumo da compra tem `cor`, `cor_elegivel`, `tamanho`, `cupom_marcado`, `cupom_aplicado` e
`preco_pix`. Para a análise, o que importa é `cupom_aplicado` em `concluiu`: a pessoa pode ter marcado o
cupom e depois escolhido a cor amarela, que não é elegível.

## Decisões

Escolhas já feitas para este protótipo, que valem mesmo se o Figma disser outra coisa:

- Tamanhos: o Figma tem "38, 37, 40, 41 / 42 (esgotado), 43, 43 (esgotado), 45 / 46". Usamos
  37, 38, 40, 41, 42 (esgotado), 43, 44 (esgotado), 45, 46, para corrigir a ordem e o 43 duplicado.
- O cupom marcado continua marcado ao trocar de cor: some na amarela e volta aplicado na laranja ou
  na verde.
- A foto grande da cor verde não existe no Figma: usamos a mesma imagem da miniatura.
- Não estão no Figma e foram criados no padrão do site: a dica da etiqueta, o erro de tamanho, o
  tamanho selecionado (borda preta) e a tela do carrinho (sem campo de cupom).
- Nomes das cores no carrinho (Laranja, Amarelo, Verde) foram inventados.
- O desktop mantém do Figma a migalha "Feminino › Roupas › Tops" e a descrição do top Nike Swoosh,
  que não combinam com o tênis.
