/* Testes de navegador do relógio de torneio.
   Rodar com:  npm i -D playwright && node testes/timer.test.js            */
const { chromium } = require('playwright');
const path = require('node:path').join(__dirname, '..', 'index.html');

const ok = [], bad = [];
function check(nome, real, esperado) {
  const passou = String(real) === String(esperado);
  (passou ? ok : bad).push(`${passou ? 'OK  ' : 'FALHA'} ${nome}: ${real}${passou ? '' : ' (esperado ' + esperado + ')'}`);
}

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  const erros = [];
  page.on('pageerror', e => erros.push('pageerror: ' + e.message));
  page.on('console', m => { if (m.type() === 'error') erros.push('console: ' + m.text()); });

  // pauseAt congela o relogio virtual: sem ele, as acoes do playwright deixam
  // vazar tempo real e os testes de fronteira ficam instaveis
  await page.clock.install({ time: new Date('2026-07-28T20:00:00') });
  await page.clock.pauseAt(new Date('2026-07-28T20:00:00'));
  await page.goto('file://' + path);

  const T = () => page.textContent('#tempo');
  const etapa = () => page.textContent('#etapa');

  // --- estado inicial ---
  check('tempo inicial', await T(), '15:00');
  check('etapa inicial', (await etapa()).replace(/\s+/g, ' ').trim(), 'Nível 1 de 15');
  check('small blind', await page.textContent('#sb'), '5');
  check('big blind', await page.textContent('#bb'), '10');
  check('selo rebuy', await page.textContent('#txtRebuy'), 'Rebuy aberto até o nível 4');
  check('botao play', await page.textContent('#btnPlay'), 'Iniciar');

  // --- contagem normal, sem deriva ---
  await page.click('#btnPlay');
  check('botao apos iniciar', await page.textContent('#btnPlay'), 'Pausar');
  await page.clock.runFor(60 * 1000);
  check('apos 1 min corrido', await T(), '14:00');
  await page.clock.runFor(13 * 60 * 1000);
  check('apos 14 min corridos', await T(), '01:00');

  // vira exatamente no fim: nivel 2 deve comecar em 15:00 cheios (zero deriva)
  await page.clock.runFor(60 * 1000);
  check('virada -> nivel 2', (await etapa()).replace(/\s+/g, ' ').trim(), 'Nível 2 de 15');
  check('nivel 2 comeca cheio', await T(), '15:00');
  check('blind do nivel 2', await page.textContent('#bb'), '20');

  // --- pausa e retomada ---
  await page.clock.runFor(5 * 60 * 1000);
  await page.click('#btnPlay');
  const pausado = await T();
  await page.clock.runFor(3 * 60 * 1000);           // tempo passa, relogio pausado nao anda
  check('pausado nao anda', await T(), pausado);
  check('valor pausado', pausado, '10:00');
  await page.click('#btnPlay');
  await page.clock.runFor(10 * 60 * 1000);

  // --- intervalo apos o nivel 4 ---
  await page.clock.runFor(15 * 60 * 1000 * 2);      // niveis 3 e 4
  check('chegou no intervalo', (await etapa()).replace(/\s+/g, ' ').trim(), 'Intervalo');
  check('nota do intervalo visivel', await page.isVisible('#notaIntervalo'), 'true');
  check('blinds escondidos no intervalo', await page.isVisible('#blinds'), 'false');
  check('ultima chamada de rebuy', await page.textContent('#txtRebuy'), 'Última chamada de rebuy');
  check('intervalo dura 10 min', await T(), '10:00');

  // --- recuperacao de tela suspensa: pula varios niveis de uma vez ---
  await page.clock.fastForward(10 * 60 * 1000 + 15 * 60 * 1000 * 3 + 5 * 60 * 1000);
  check('recuperou para o nivel 8', (await etapa()).replace(/\s+/g, ' ').trim(), 'Nível 8 de 15');
  check('resto correto apos suspensao', await T(), '10:00');
  check('rebuy encerrado', await page.textContent('#txtRebuy'), 'Rebuy encerrado');

  // --- ajuste manual +/- 1 min ---
  await page.click('#btnMais');
  check('+1 min', await T(), '11:00');
  await page.click('#btnMenos');
  await page.click('#btnMenos');
  check('-2 min', await T(), '09:00');

  // --- jogadores, rebuys, stack medio e premiacao ---
  for (let i = 0; i < 8; i++) await page.click('#entMais');   // 8 entradas (e 8 jogadores)
  for (let i = 0; i < 3; i++) {
    await page.click('#rebMais');                             // rebuy fora da janela pede confirmacao
    await page.waitForSelector('#modalConfirma.aberto');
    await page.click('#confirmaSim');
    await page.waitForSelector('#modalConfirma', { state: 'hidden' });
  }
  check('entradas', await page.textContent('#vEntradas'), '8');
  check('jogadores', await page.textContent('#vJogadores'), '8');
  check('rebuys', await page.textContent('#vRebuys'), '3');
  check('fichas em jogo', await page.textContent('#vFichas'), '5.500');   // (8+3) x 500
  check('stack medio', await page.textContent('#vStack'), '688');         // 5500/8
  check('premio total', await page.textContent('#vPremio'), 'R$ 92');     // 8 x R$10 + 3 x R$4

  await page.click('#jogMenos');
  check('stack medio apos eliminacao', await page.textContent('#vStack'), '786');

  // --- premiacao fecha com o total ---
  await page.click('#btnConfig');
  await page.waitForSelector('#modalConfig.aberto');
  const premios = await page.$$eval('#listaPremios .premio .val', els => els.map(e => e.textContent));
  check('divisao com 8 entradas tem 3 lugares + total', premios.length, 4);
  const valores = premios.map(v => Number(v.replace(/\D/g, '')));
  check('soma da premiacao = total', valores.slice(0, 3).reduce((a, b) => a + b, 0), valores[3]);
  check('soma das fichas do stack inicial', await page.textContent('#somaInicial b'), '500');
  check('soma das fichas do rebuy', await page.textContent('#somaRebuy b'), '500');
  check('stack inicial marcado como ok', await page.getAttribute('#somaInicial', 'class'), 'soma ok');
  check('rebuy marcado como ok', await page.getAttribute('#somaRebuy', 'class'), 'soma ok');
  await page.keyboard.press('Escape');

  // --- persistencia: recarrega e o relogio continua de onde estava ---
  const antes = await T();
  await page.reload();
  check('sobreviveu ao reload', await T(), antes);
  check('nivel sobreviveu ao reload', (await etapa()).replace(/\s+/g, ' ').trim(), 'Nível 8 de 15');
  check('rebuys sobreviveram', await page.textContent('#vRebuys'), '3');

  // relogio segue rodando apos o reload
  await page.clock.runFor(60 * 1000);
  check('continua correndo apos reload', await T(), '08:00');

  // --- estrutura: total e edicao ---
  await page.click('#btnEstrutura');
  await page.waitForSelector('#modalEstrutura.aberto');
  const linhas = await page.$$eval('#corpoEstrutura tr', els => els.length);
  check('linhas na estrutura', linhas, 17);          // 15 niveis + 2 intervalos
  const resumo = (await page.textContent('#resumoEstrutura')).replace(/\s+/g, ' ');
  check('resumo tem 15 niveis', /15 níveis/.test(resumo), 'true');
  check('resumo tem duracao', /3h47min/.test(resumo), 'true');
  await page.keyboard.press('Escape');

  // --- atalhos de teclado ---
  await page.keyboard.press('Space');
  check('espaco pausa', await page.textContent('#btnPlay'), 'Iniciar');
  await page.keyboard.press('ArrowRight');
  check('seta direita avanca', (await etapa()).replace(/\s+/g, ' ').trim(), 'Nível 9 de 15');
  await page.keyboard.press('ArrowLeft');
  check('seta esquerda volta', (await etapa()).replace(/\s+/g, ' ').trim(), 'Nível 8 de 15');
  await page.keyboard.press('e');
  check('tecla E elimina jogador', await page.textContent('#vJogadores'), '6');

  // --- ultimo nivel: nao deve estourar a estrutura ---
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await page.click('#btnPlay');
  await page.clock.fastForward(5 * 60 * 60 * 1000);   // 5h: passa do fim
  check('para no ultimo nivel', (await etapa()).replace(/\s+/g, ' ').trim(), 'Nível 15 de 15');
  check('blind final', await page.textContent('#bb'), '3.000');
  check('zera no fim', await T(), '00:00');
  check('botao mostra fim', await page.textContent('#btnPlay'), 'Fim');

  // ------------------------------------------------------------------
  // Color-up automatico: a maleta e finita e o blind sobe, entao o
  // relogio precisa apontar sozinho qual valor sai de circulacao.
  //
  // Cada cenario ganha uma pagina propria semeada por addInitScript. Nao da
  // para "limpar e recarregar" a mesma pagina: o beforeunload salva o estado
  // em memoria por cima da limpeza, e a proxima carga volta de onde parou.
  // ------------------------------------------------------------------
  async function paginaColorUp(config) {
    const pg = await browser.newPage({ viewport: { width: 1280, height: 900 } });
    pg.on('pageerror', e => erros.push('colorup pageerror: ' + e.message));
    pg.on('console', m => { if (m.type() === 'error') erros.push('colorup console: ' + m.text()); });
    await pg.addInitScript(cfg => {
      localStorage.clear();
      if (cfg) localStorage.setItem('relogio-torneio-poker-v1', JSON.stringify({ C: cfg }));
    }, config || null);
    await pg.clock.install({ time: new Date('2026-07-28T19:00:00') });
    await pg.clock.pauseAt(new Date('2026-07-28T19:00:00'));
    await pg.goto('file://' + path);
    return pg;
  }
  const visivel = pg => pg.locator('#alertaColorUp').isVisible();
  const textoCU = async pg => (await pg.textContent('#colorUpTexto')).replace(/\s+/g, ' ').trim();

  // --- cenario 1: o blind passa por cima da ficha ---
  const cu1 = await paginaColorUp();
  check('sem entradas nao ha o que recolher', await visivel(cu1), 'false');

  for (let i = 0; i < 5; i++) await cu1.click('#entMais');   // 5 x 5 fichas de 5
  check('nivel 1 (5/10): a ficha de 5 ainda vale', await visivel(cu1), 'false');

  await cu1.click('#btnPlay');
  await cu1.clock.fastForward(70 * 60 * 1000);               // chega ao 50/100
  check('blind passou de 5: pede color-up', await visivel(cu1), 'true');
  check('diz quantas estao na mesa', /fichas de 5 .*25 na mesa/.test(await textoCU(cu1)), 'true');
  check('aponta o motivo', /blind está em 50 e ela virou troco/.test(await textoCU(cu1)), 'true');

  await cu1.click('#colorUpFeito');
  check('depois de recolher, o aviso some', await visivel(cu1), 'false');
  await cu1.clock.fastForward(15 * 60 * 1000);
  check('nao volta a pedir a mesma ficha', await visivel(cu1), 'false');

  await cu1.clock.fastForward(75 * 60 * 1000);
  check('avisa o proximo valor quando chega a vez', await visivel(cu1), 'true');
  check('agora e a ficha de 25', /fichas de 25/.test(await textoCU(cu1)), 'true');

  // --- cenario 2: dentro do intervalo, vira instrucao na nota grande ---
  const cu2 = await paginaColorUp();
  for (let i = 0; i < 5; i++) await cu2.click('#entMais');
  await cu2.click('#btnPlay');
  await cu2.clock.fastForward(60 * 60 * 1000 + 30 * 1000);   // 30s dentro do 1o intervalo
  const nota = (await cu2.textContent('#notaIntervalo')).replace(/\s+/g, ' ');
  check('a nota do intervalo ganha o color-up', /Color-up: recolher as fichas de 5/.test(nota), 'true');

  // --- cenario 3: a maleta acaba antes de o blind subir ---
  const cu3 = await paginaColorUp({ fichasDisponiveis: { 1: 20, 5: 50, 25: 50, 50: 50, 100: 21 } });
  for (let i = 0; i < 5; i++) await cu3.click('#entMais');   // 5 x 2 = 10 fichas de 100
  check('maleta ainda cobre o rebuy', await visivel(cu3), 'false');
  for (let i = 0; i < 2; i++) await cu3.click('#rebMais');   // + 2 x 4 = 18 de 100
  check('maleta curta pede color-up com o blind ainda baixo', await visivel(cu3), 'true');
  check('explica que a maleta nao cobre o proximo rebuy',
        /restam só 3 na maleta/.test(await textoCU(cu3)), 'true');

  // ------------------------------------------------------------------
  // Alarme da virada de blind. Nao da para "ouvir" no teste, entao a
  // instrumentacao conta os osciladores que a pagina manda tocar e
  // registra as vibracoes pedidas.
  // ------------------------------------------------------------------
  const pAudio = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  await pAudio.addInitScript(() => {
    window.__osc = 0;
    window.__vibra = [];
    const AC = window.AudioContext;
    window.AudioContext = class extends AC {
      createOscillator() { window.__osc++; return super.createOscillator(); }
    };
    navigator.vibrate = p => { window.__vibra.push(p); return true; };
  });
  await pAudio.clock.install({ time: new Date('2026-07-28T19:00:00') });
  await pAudio.clock.pauseAt(new Date('2026-07-28T19:00:00'));
  await pAudio.goto('file://' + path);
  await pAudio.evaluate(() => localStorage.clear());
  await pAudio.reload();

  const osc = () => pAudio.evaluate(() => window.__osc);
  const vibra = () => pAudio.evaluate(() => window.__vibra.length);

  await pAudio.click('#btnPlay');
  await pAudio.evaluate(() => { window.__osc = 0; window.__vibra = []; });
  check('nada toca no meio do nivel', await osc(), 0);

  // vira o nivel 1 -> 2: alarme de 3s em ciclos de 0,5s = 6 ciclos,
  // 2 toques por ciclo, 3 osciladores por toque = 36
  await pAudio.clock.fastForward(15 * 60 * 1000);
  check('alarme dispara na virada de blind', await osc(), 36);
  check('vibracao pedida na virada', await vibra(), 1);
  check('tela pisca junto com o som',
        await pAudio.evaluate(() => document.getElementById('flash').classList.contains('bate')), 'true');

  // duracao configuravel: 1s = 2 ciclos = 12 osciladores
  await pAudio.evaluate(() => { window.__osc = 0; });
  await pAudio.click('#btnConfig');
  await pAudio.fill('#cfgAlarme', '1');
  await pAudio.keyboard.press('Escape');
  await pAudio.clock.fastForward(15 * 60 * 1000);
  check('duracao do alarme configuravel', await osc(), 12);

  // som desligado nao toca nada
  await pAudio.evaluate(() => { window.__osc = 0; });
  await pAudio.click('#btnSom');
  await pAudio.clock.fastForward(15 * 60 * 1000);
  check('som desligado nao toca', await osc(), 0);
  await pAudio.click('#btnSom');

  // o botao de teste toca sem precisar esperar a virada
  await pAudio.evaluate(() => { window.__osc = 0; });
  await pAudio.click('#btnConfig');
  await pAudio.click('#testarAlarme');
  check('botao de teste toca o alarme', await osc() > 0, 'true');
  await pAudio.keyboard.press('Escape');

  // varias etapas pulando de uma vez (tela suspensa) devem soar UMA vez
  await pAudio.evaluate(() => { window.__osc = 0; window.__vibra = []; });
  await pAudio.clock.fastForward(60 * 60 * 1000);
  check('tela suspensa: alarme soa uma vez so, nao um por nivel', await vibra(), 1);

  pAudio.on('pageerror', e => erros.push('audio pageerror: ' + e.message));

  // ------------------------------------------------------------------
  // Publicada, a pagina roda dentro de um iframe com sandbox sem
  // 'allow-modals' — ali o navegador ignora window.confirm() e devolve
  // false, entao o botao Zerar simplesmente nao fazia nada. Estes testes
  // rodam no mesmo cenario para travar a regressao.
  // ------------------------------------------------------------------
  const fs = require('node:fs');
  const os = require('node:os');
  const pathMod = require('node:path');
  const harness = pathMod.join(os.tmpdir(), 'relogio-sandbox.html');
  fs.writeFileSync(harness,
    `<iframe sandbox="allow-scripts allow-same-origin" src="file://${path}"
             style="width:1200px;height:760px;border:0"></iframe>`);

  const pSand = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  const errosSand = [];
  pSand.on('pageerror', e => errosSand.push('pageerror: ' + e.message));
  pSand.on('dialog', async d => { errosSand.push('dialog nativo vazou: ' + d.type()); await d.dismiss(); });
  await pSand.goto('file://' + harness);
  const fr = pSand.frameLocator('iframe');
  const jog = () => fr.locator('#vJogadores').textContent();
  const confirmaVisivel = () => fr.locator('#modalConfirma').isVisible();

  await fr.locator('#jogMais').click();
  await fr.locator('#jogMais').click();
  await fr.locator('#btnZerar').click();
  await pSand.waitForTimeout(250);
  check('sandbox: Zerar abre a confirmacao propria', await confirmaVisivel(), 'true');

  await fr.locator('#confirmaNao').click();
  await pSand.waitForTimeout(150);
  check('sandbox: Cancelar preserva os dados', await jog(), '2');

  await fr.locator('#btnZerar').click();
  await pSand.waitForTimeout(250);
  await fr.locator('#confirmaSim').click();
  await pSand.waitForTimeout(250);
  check('sandbox: Confirmar zera de verdade', await jog(), '0');
  check('sandbox: modal fecha ao confirmar', await confirmaVisivel(), 'false');

  // Escape e clique no fundo precisam resolver a promessa, senao a proxima
  // confirmacao ficaria pendurada e o botao voltaria a "nao funcionar"
  await fr.locator('#jogMais').click();
  await fr.locator('#btnZerar').click();
  await pSand.waitForTimeout(250);
  await pSand.keyboard.press('Escape');
  await pSand.waitForTimeout(150);
  check('sandbox: Escape cancela', await jog(), '1');

  await fr.locator('#btnZerar').click();
  await pSand.waitForTimeout(250);
  await fr.locator('#modalConfirma').click({ position: { x: 5, y: 5 } });
  await pSand.waitForTimeout(150);
  check('sandbox: clique no fundo cancela', await jog(), '1');

  // o foco fica em Cancelar: Espaco e o atalho de play/pause e nao pode
  // acabar confirmando um reset por reflexo
  await fr.locator('#btnZerar').click();
  await pSand.waitForTimeout(250);
  await pSand.keyboard.press(' ');
  await pSand.waitForTimeout(250);
  check('sandbox: Espaco nao zera o torneio', await jog(), '1');
  check('sandbox: Espaco nao inicia o relogio com o modal aberto',
        await fr.locator('#btnPlay').textContent(), 'Iniciar');

  await fr.locator('#btnZerar').click();
  await pSand.waitForTimeout(250);
  await fr.locator('#confirmaSim').click();
  await pSand.waitForTimeout(250);
  check('sandbox: reabre normal apos varios cancelamentos', await jog(), '0');

  erros.push(...errosSand);
  fs.unlinkSync(harness);

  await browser.close();

  console.log(ok.join('\n'));
  if (bad.length) { console.log('\n=== FALHAS ===\n' + bad.join('\n')); }
  if (erros.length) { console.log('\n=== ERROS DE JS ===\n' + erros.join('\n')); }
  console.log(`\n${ok.length} passaram, ${bad.length} falharam, ${erros.length} erros de js`);
  process.exit(bad.length || erros.length ? 1 : 0);
})();
