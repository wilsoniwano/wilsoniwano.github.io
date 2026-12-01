# Protótipo · Sacola para presente no carrinho (mobile)

Protótipo estático (HTML + CSS + JS, sem build) para teste de usabilidade.

## Fluxo

1. **Instruções** — cenário e tarefa para quem participa (texto em `index.html`).
2. **Carrinho** — só o link "Adicionar sacola para presente" (nos dois itens), o banner "Sacola para presente"
   (depois dos itens) e o botão "Continuar" funcionam. O link e o banner abrem o mesmo modal.
   "Continuar" aqui leva para a tela "Fim da tarefa" (participante seguiu sem a sacola).
3. **Modal da sacola** — galeria deslizável (10 fotos), escolha de tamanho, fechar (X, fundo ou Esc),
   erro se tentar adicionar sem tamanho, "Adicionar ao carrinho".
4. **Carrinho com a sacola** — última tela, sem o banner. Só o "voltar" do cabeçalho funciona: ele reinicia no
   carrinho inicial (sem a sacola). O item mostra o tamanho escolhido e o resumo soma os R$ 10,99.

## Rodar

```bash
python3 -m http.server 8765
```

Abra `http://localhost:8765` no celular (mesma rede: use o IP da máquina) ou publique a pasta
em qualquer hospedagem estática (Netlify Drop, Vercel, GitHub Pages).

## Para a moderação

Os eventos do teste (abriu modal — com a origem `banner` ou `link-produto` —, tamanho escolhido, fotos vistas, tempo em segundos) ficam em
`window.prototipoEventos` e no console do navegador.

Em `app.js`, `SINCRONIZAR_GALERIA_COM_TAMANHO` faz a galeria ir para as fotos do tamanho escolhido.
Mude para `false` para desligar.
