// Teste rápido de cansaço visual (6 perguntas). Roda só no navegador: nada é enviado.
(function () {
  var ESCALA = ['Raramente', 'Às vezes', 'Quase todo dia'];
  var PERGUNTAS = [
    { id: 'telas', t: 'Quantas horas por dia você passa em telas?', o: ['Menos de 4 horas', 'De 4 a 8 horas', 'Mais de 8 horas'] },
    { id: 'cansaco', t: 'No fim do dia, seus olhos ficam cansados, ardendo ou secos?', o: ESCALA },
    { id: 'foco', t: 'Depois de muito tempo na tela, a visão fica embaçada ou custa a focar?', o: ESCALA },
    { id: 'cabeca', t: 'Você sente dor de cabeça ou peso na testa e nas têmporas ao fim do expediente?', o: ESCALA },
    { id: 'pausas', t: 'Com que frequência você faz uma pausa e olha para longe da tela?', o: ['Várias vezes por hora', 'Algumas vezes por dia', 'Quase nunca'] },
    { id: 'alerta', t: 'Nas últimas semanas você teve perda súbita de visão, dor forte no olho, flashes de luz ou uma "cortina" na visão?', o: ['Não', 'Sim'], alerta: true }
  ];
  var TELAS = { menos4: 0, '4a8': 1, mais8: 2 };

  var NIVEIS = [
    { max: 3, nome: 'Cansaço leve', cor: '#dff3e5', tit: 'Seus olhos estão bem, mas a rotina de tela já pede cuidado',
      txt: 'Você tem poucos sinais de cansaço visual. É o melhor momento para criar hábitos simples, antes que o cansaço vire rotina.',
      oferta: 'Quer manter seus olhos assim nos próximos anos?' },
    { max: 6, nome: 'Cansaço moderado', cor: '#fdf0d8', tit: 'Seus olhos dão sinais claros de cansaço de tela',
      txt: 'Cansaço, ardência ou dificuldade de foco aparecem com frequência. Isso costuma vir de muitas horas de foco perto, de piscar menos e de poucas pausas. Pausas e exercícios simples ajudam no conforto do dia a dia.',
      oferta: 'Quer um passo a passo para aliviar esse cansaço nos próximos 7 dias?' },
    { max: 10, nome: 'Cansaço alto', cor: '#fbe1da', tit: 'Seus olhos estão pedindo uma pausa de verdade',
      txt: 'Os sinais de cansaço visual aparecem quase todo dia. Vale começar hoje com pausas e exercícios, e marcar uma consulta com oftalmologista para conferir se está tudo bem, principalmente se faz tempo desde a última.',
      oferta: 'Quer um plano diário para cuidar do conforto dos seus olhos?' }
  ];
  var DICAS = {
    pausas: '<b>Regra 20-20-20:</b> a cada 20 minutos, olhe para algo a uns 6 metros por 20 segundos.',
    cansaco: '<b>Piscar consciente:</b> a cada hora, pisque devagar 10 vezes, fechando bem os olhos.',
    foco: '<b>Perto e longe:</b> alterne o olhar entre o polegar e um ponto distante, 10 vezes.',
    cabeca: '<b>Ajuste a tela:</b> topo do monitor na altura dos olhos, a um braço de distância, sem reflexo de janela.',
    telas: '<b>Palming:</b> esfregue as mãos, cubra os olhos fechados por 30 segundos e respire devagar.'
  };

  var $ = function (id) { return document.getElementById(id); };
  var resp = [], i = 0, iniciou = false;
  function px(nome, dados) { try { if (window.fbq) fbq('trackCustom', nome, dados || {}); } catch (e) {} }

  function mostra() {
    var p = PERGUNTAS[i];
    $('qn').textContent = 'Pergunta ' + (i + 1) + ' de ' + PERGUNTAS.length;
    $('bar').style.width = (i / PERGUNTAS.length * 100) + '%';
    $('qt').textContent = p.t;
    $('voltar').hidden = i === 0;
    var box = $('qo'); box.innerHTML = '';
    p.o.forEach(function (txt, v) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'opt'; b.textContent = txt;
      b.onclick = function () { responde(v); };
      box.appendChild(b);
    });
  }
  function responde(v) {
    if (!iniciou) { iniciou = true; px('TesteRapidoIniciado'); }
    resp[i] = v; i++;
    if (i < PERGUNTAS.length) mostra(); else resultado();
  }
  function resultado() {
    var pts = 0, piores = [];
    PERGUNTAS.forEach(function (p, k) {
      if (p.alerta) return;
      pts += resp[k];
      piores.push({ id: p.id, v: resp[k] });
    });
    var alerta = resp[PERGUNTAS.length - 1] === 1;
    var n = NIVEIS.filter(function (x) { return pts <= x.max; })[0];
    $('quiz').hidden = true; $('intro').hidden = true; $('res').hidden = false;
    $('alerta').hidden = !alerta;
    $('nivel').textContent = n.nome; $('nivel').style.background = n.cor;
    $('rt').textContent = n.tit; $('rd').textContent = n.txt; $('ot').textContent = n.oferta;
    setTimeout(function () { $('dot').style.left = (pts / 10 * 100) + '%'; }, 60);
    piores.sort(function (a, b) { return b.v - a.v; });
    $('dicas').innerHTML = piores.slice(0, 3).map(function (x) { return '<div class="tip">' + DICAS[x.id] + '</div>'; }).join('');
    window.scrollTo(0, 0);
    px('TesteRapidoConcluido', { nivel: n.nome, pontos: pts, alerta: alerta });
    try { if (window.clarity) clarity('set', 'nivel_teste', n.nome); } catch (e) {}
  }

  $('voltar').onclick = function () { if (i > 0) { i--; mostra(); } };
  $('refazer').onclick = function () {
    resp = []; i = 0; $('res').hidden = true; $('quiz').hidden = false; $('intro').hidden = false; mostra();
  };

  // Vindo da página inicial com a 1ª resposta (?telas=4a8), começa na 2ª pergunta
  var t = new URLSearchParams(location.search).get('telas');
  if (t in TELAS) { resp[0] = TELAS[t]; i = 1; iniciou = true; px('TesteRapidoIniciado'); }
  mostra();
})();
