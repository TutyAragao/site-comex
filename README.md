# River Club Poker — Relógio de Torneio

♠ ♥ *A mesa é nossa.* ♦ ♣

Um arquivo só (`index.html`), sem dependência nenhuma, sem build, sem internet.
Abra no navegador — celular, notebook ou a TV da sala — e está funcionando.

## Como usar na noite do jogo

1. Abra o `index.html` e deixe em tela cheia (botão no canto ou tecla `F`).
2. Registre as entradas conforme o pessoal for chegando (botão `+` em **Entradas**).
3. Antes da primeira mão, abra **Fichas & prêmios** e toque em **Tocar o alarme**
   para conferir o volume — o navegador só libera som depois do primeiro toque
   na tela, e é melhor descobrir isso agora do que na virada do nível 1.
4. `Iniciar` e pronto. O resto é `Espaço` para pausar e `R` a cada rebuy.

## O alarme da virada de blind

Toda mudança de blind dispara um **alarme sonoro** de alguns segundos — não um
beep, um alarme que repete até alguém olhar. Ele soa em três frentes ao mesmo
tempo, porque numa mesa com gente conversando uma só não basta:

- **som**: batidas secas subindo, repetidas pela duração configurada (3 s por
  padrão, ajustável até 15). Os intervalos têm um toque próprio, mais grave e
  espaçado, para não confundir "virou o blind" com "hora do café";
- **vibração**: no celular, junto com o som;
- **tela**: pisca em dourado, para quem estiver de fone ou com o som no mudo.

Volume e duração ficam em **Fichas & prêmios → Alarme da virada de blind**,
com um botão para testar na hora. Se várias etapas passarem de uma vez (tela
suspensa, celular no bolso), o alarme toca **uma vez só** ao voltar, não uma
para cada nível pulado.

Enquanto o relógio roda, a tela não apaga (Wake Lock, onde o navegador oferece).
O estado é salvo no próprio navegador: se alguém fechar a aba ou der F5 sem querer,
é só reabrir que o relógio volta no ponto certo — inclusive contando o tempo que
passou com a página fechada.

### Atalhos

| Tecla | O que faz |
|---|---|
| `Espaço` | inicia / pausa |
| `→` `←` | próximo nível / nível anterior |
| `R` | registra um rebuy |
| `E` | elimina um jogador |
| `S` | liga/desliga o som |
| `F` | tela cheia |

O `←` volta primeiro para o começo do nível atual; só no segundo toque é que ele
troca de nível. Serve para quando você adianta um nível sem querer.

## A estrutura que vem por padrão

15 níveis, começando em 5/10 e terminando em 1500/3000, com dois intervalos:
207 minutos de jogo + 20 de pausa, ou seja **3h47 no papel** — na prática costuma
acabar antes, porque a mesa esvazia.

| Etapa | Blinds | Min |
|---|---|---|
| 1–4 | 5/10 · 10/20 · 15/30 · 25/50 | 15 |
| **Intervalo** | fim do rebuy · color-up das fichas de 1 e 5 | 10 |
| 5–9 | 50/100 · 75/150 · 100/200 · 150/300 · 200/400 | 15 |
| **Intervalo** | color-up das fichas de 25 | 10 |
| 10–15 | 300/600 · 400/800 · 500/1000 · 700/1400 · 1000/2000 · 1500/3000 | 12 |

Tudo isso é editável na tela (**Estrutura**): minutos, blinds, ante, ordem das
etapas e o texto de cada intervalo. Dá para calibrar depois da primeira noite —
a estrutura fica salva.

## Color-up automático

A maleta é finita: cada entrada e cada rebuy tiram fichas dela. O relógio
acompanha isso sozinho e avisa na tela quando um valor precisa sair de
circulação — com o número de fichas que estão na mesa e o motivo:

> *No próximo intervalo, recolham as fichas de **5** — 25 na mesa, o blind está
> em 50 e ela virou troco.*

São dois gatilhos independentes:

- **a ficha virou troco**: quando são precisas 10 delas para pagar um small
  blind. Não é "valor menor que o blind" — a 50/100 isso mandaria recolher as
  de 25, que ainda montam o blind em duas. Com o fator 10, o alerta cai
  exatamente nos dois color-ups que a estrutura padrão já traz escritos;
- **a maleta não cobre o próximo rebuy**: quando o que sobrou na caixa é menos
  do que um rebuy leva daquele valor. Esse dispara mesmo com o blind baixo.

Dentro do intervalo a instrução entra na nota grande, junto do texto da etapa.
O botão **Já recolhemos** tira o aviso e põe aquele valor fora do jogo — os
rebuys seguintes passam a ser pagos só com o que ainda roda na mesa.

## Os valores da casa

Já vêm preenchidos com o que está na arte do River Club: buy-in **R$ 10**,
re-buy **R$ 4**, **2 re-buy máximo por jogador** e rebuy aberto até o nível 4.
Passar do limite não trava nada — o relógio pede confirmação e segue, porque
quem manda na mesa é a mesa. Tudo isso é editável em **Fichas & prêmios**.

A regra recreativa (levou o pote com **7,2 off**, ganha uma ficha de 25 de cada
um) fica anotada em **Regras da casa**, na mesma tela — o relógio não controla
isso, só não deixa esquecer.

## Duas decisões que valem explicar

**O rebuy é de 500 fichas, não 400.** A composição original (2×100 + 2×50 + 4×25)
somava 400. Aqui o rebuy vem como **4×100 + 2×50 = 500**, igual ao stack inicial.
Se a intenção era 400 mesmo, muda em **Fichas & prêmios** — o campo de composição
mostra a soma em tempo real e avisa quando ela não bate com o stack configurado.

**As fichas de 1 ficam fora do jogo.** Com 6 por jogador elas não têm uso nenhum
numa estrutura que começa em 5/10, e só atrapalham a contagem. Por isso o stack
inicial padrão é 5×5 + 3×25 + 4×50 + 2×100 = 500 (14 fichas por jogador), e o
primeiro intervalo já traz a instrução de color-up. Se você quiser usá-las, é só
colocar a quantidade na tela de fichas.

## Por que o relógio não atrasa

O erro clássico de timer em JavaScript é somar `-1s` a cada `setInterval`: a cada
volta o navegador atrasa uns milissegundos, e ao longo de uma noite inteira isso
vira minutos de diferença. Aqui nada é acumulado — cada nível guarda o **timestamp
absoluto** em que termina, e o que aparece na tela é sempre `fim - agora`. O tique
de 200 ms só redesenha; ele não é a fonte da verdade.

O mesmo mecanismo resolve a tela suspensa: quando a aba volta, o relógio compara
os horários, recupera quantas etapas passaram e avisa na tela — encadeando o fim
de cada nível no anterior, sem perder um milissegundo no caminho.

## Testes

Os testes de navegador (Playwright) cobrem a virada de nível sem deriva, a
recuperação depois da tela suspensa, a persistência num reload no meio do
torneio, os intervalos, a janela de rebuy, o stack médio, a premiação, o alarme
da virada (contando os osciladores que a página dispara), os dois gatilhos do
color-up e a confirmação própria rodando dentro de um iframe com sandbox, que é
como a página fica publicada:

```sh
npm i -D playwright && node testes/timer.test.js
```
