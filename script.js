/* =============================================================
   script.js  -  o comportamento da página de vendas
   Seções:
   1. Configurações (É AQUI QUE VOCÊ MEXE)
   2. Pegando os elementos do HTML
   3. Variáveis de controle
   4. Funções de ajuda
   5. Textos e botão de contato
   6. Mostrar e esconder os textos
   7. Fundo que acompanha a cor do vídeo
   8. Barra de progresso
   9. Toques na tela (1 toque, 2 toques e pulo)
   10. Eventos do vídeo e do mouse
   11. Escolhendo o tipo de vídeo e iniciando o site
   ============================================================= */


/* =============================================================
   1. CONFIGURAÇÕES
   Mude os valores entre aspas ou os números. O resto não precisa.
   ============================================================= */
const configuracao = {

  // Textos da página
  titulo: "Pare de depender apenas de indicação para vender seus serviços",
  subtitulo: "Assista a este vídeo de apenas 5 minutos e, ao final, fale com nossa equipe.",

  // Botão de contato
  textoBotao: "Falar com nossa equipe",
  linkBotao: "https://www.marinaefabionascimento.com.br/formulario",

  // VÍDEO: preencha SÓ UM dos dois e deixe o outro vazio ("")
  videoMp4: "video.mp4",   // endereço do vídeo .mp4. Ex: "videos/apresentacao.mp4"
  idYoutube: "",  // só o código do YouTube. Ex: "dQw4w9WgXcQ"

  // Depois de quantos segundos de vídeo o botão é liberado (0 = já liberado)
  segundosParaLiberarBotao: 15,

  // Quantos segundos o duplo toque pula
  segundosDoPulo: 6,

  // Ajustes finos (tempos em milissegundos: 1000 = 1 segundo)
  msTextosVisiveis: 3500,        // quanto tempo os textos ficam na tela depois de um toque
  msIgnorarMouseAposPlay: 1500,  // depois do play, o mouse é ignorado por este tempo
  msJanelaDuploToque: 380,       // tempo máximo entre os 2 toques do duplo toque
  msJanelaSequenciaPulos: 700    // tempo para continuar pulando (+12s, +18s...)
};


/* =============================================================
   2. PEGANDO OS ELEMENTOS DO HTML
   Cada variável guarda um elemento da página (pelo id do HTML)
   ============================================================= */
const tela = document.getElementById("tela");
const video = document.getElementById("videoPrincipal");
const areaYoutube = document.getElementById("areaYoutube");
const sombraInferior = document.getElementById("sombraInferior");
const blocoTexto = document.getElementById("blocoTexto");
const botaoContato = document.getElementById("botaoContato");
const botaoPlay = document.getElementById("botaoPlay");
const avisoPulo = document.getElementById("avisoPulo");
const barraProgresso = document.getElementById("barraProgresso");
const trilho = document.getElementById("trilho");
const preenchimento = document.getElementById("preenchimento");
const bolinha = document.getElementById("bolinha");


/* =============================================================
   3. VARIÁVEIS DE CONTROLE
   Guardam o que está acontecendo na página neste momento
   ============================================================= */
let botaoLiberado = false;        // true = o botão de contato já pode aparecer
let temporizadorTextos = null;    // relógio que esconde os textos sozinho
let ignorarMouseAte = 0;          // momento até o qual o mouse é ignorado
let arrastandoBarra = false;      // true = está arrastando a barra de progresso

// Toques
let inicioDoToque = null;         // onde e quando o dedo encostou
let momentoUltimoToque = 0;       // quando foi o último toque
let ladoUltimoToque = "";         // "esquerda" ou "direita"
let momentoUltimoPulo = 0;        // quando foi o último pulo
let segundosAcumulados = 0;       // soma dos pulos seguidos (6, 12, 18...)
let ladoAcumulado = "";           // lado dos pulos seguidos
let estadoAntesDoToque = null;    // guarda se o vídeo estava pausado antes do toque
let temporizadorAviso = null;     // relógio que esconde o aviso "+6s"

// Cor do fundo
let matizAtual = 21;              // cor atual do fundo
let leituraDeCorFalhou = false;   // true = o navegador não deixou ler a cor do vídeo


/* =============================================================
   4. FUNÇÕES DE AJUDA
   ============================================================= */

// Mantém um número dentro de um limite. Ex: limitar(150, 0, 100) devolve 100
function limitar(valor, minimo, maximo) {
  if (valor < minimo) {
    return minimo;
  }
  if (valor > maximo) {
    return maximo;
  }
  return valor;
}


/* =============================================================
   5. TEXTOS E BOTÃO DE CONTATO
   ============================================================= */

// Coloca os textos do "configuracao" dentro do HTML
function preencherTextos() {
  document.getElementById("titulo").textContent = configuracao.titulo;
  document.getElementById("subtitulo").textContent = configuracao.subtitulo;
  document.getElementById("textoBotao").textContent = configuracao.textoBotao;
  botaoContato.href = configuracao.linkBotao;
}

// Libera o botão de contato (só faz isso uma vez).
// Ele não aparece na hora: espera os textos voltarem à tela.
function liberarBotao() {
  if (botaoLiberado === true) {
    return;
  }
  botaoLiberado = true;
  botaoContato.classList.add("liberado");
}


/* =============================================================
   6. MOSTRAR E ESCONDER OS TEXTOS
   "Textos" aqui = título, subtítulo, botão, sombra e barra de progresso
   ============================================================= */

// Esconde tudo para o vídeo ficar limpo
function esconderTextos() {
  if (arrastandoBarra === true) {
    return; // não esconde enquanto arrasta a barra
  }
  clearTimeout(temporizadorTextos);
  blocoTexto.classList.add("escondido");
  sombraInferior.classList.add("escondido");
  botaoContato.classList.add("escondido");
  barraProgresso.classList.add("escondido");
}

// Mostra tudo de volta
function mostrarTextos() {
  blocoTexto.classList.remove("escondido");
  sombraInferior.classList.remove("escondido");
  botaoContato.classList.remove("escondido");
  barraProgresso.classList.remove("escondido");
}

// Responde true se os textos estão aparecendo
function textosEstaoVisiveis() {
  if (blocoTexto.classList.contains("escondido")) {
    return false;
  }
  return true;
}

// Liga o relógio que esconde os textos depois de alguns segundos
function agendarSumicoDosTextos() {
  clearTimeout(temporizadorTextos);
  temporizadorTextos = setTimeout(function () {
    if (video.paused === false) {
      esconderTextos();
    }
  }, configuracao.msTextosVisiveis);
}


/* =============================================================
   7. FUNDO QUE ACOMPANHA A COR DO VÍDEO
   ⚠ PARTE MAIS AVANÇADA: usa um "canvas" (uma tela de desenho
   invisível) para descobrir a cor média do vídeo. Se o navegador
   bloquear a leitura, o fundo simplesmente fica na cor padrão.
   ============================================================= */
const canvasDeCor = document.createElement("canvas");
canvasDeCor.width = 8;
canvasDeCor.height = 8;
const contextoDeCor = canvasDeCor.getContext("2d", { willReadFrequently: true });

function adaptarFundoAoVideo() {
  if (leituraDeCorFalhou === true || video.readyState < 2) {
    return;
  }

  // "try/catch": tenta fazer; se der erro, cai no catch sem quebrar o site
  try {
    // Desenha o quadro atual do vídeo numa miniatura de 8x8 pixels
    contextoDeCor.drawImage(video, 0, 0, 8, 8);
    const pixels = contextoDeCor.getImageData(0, 0, 8, 8).data;

    // Soma a cor de todos os pixels (cada pixel ocupa 4 posições: R, G, B, transparência)
    let vermelho = 0;
    let verde = 0;
    let azul = 0;
    const quantidade = pixels.length / 4;
    for (let i = 0; i < pixels.length; i = i + 4) {
      vermelho = vermelho + pixels[i];
      verde = verde + pixels[i + 1];
      azul = azul + pixels[i + 2];
    }
    vermelho = vermelho / (quantidade * 255);
    verde = verde / (quantidade * 255);
    azul = azul / (quantidade * 255);

    // Conta para transformar a cor média em "matiz" (o tom: laranja, azul, verde...)
    const maior = Math.max(vermelho, verde, azul);
    const menor = Math.min(vermelho, verde, azul);
    const diferenca = maior - menor;
    const luz = (maior + menor) / 2;

    let matiz = matizAtual % 360;
    if (diferenca > 0.02) {
      if (maior === vermelho) {
        matiz = ((verde - azul) / diferenca) % 6;
      } else if (maior === verde) {
        matiz = (azul - vermelho) / diferenca + 2;
      } else {
        matiz = (vermelho - verde) / diferenca + 4;
      }
      matiz = matiz * 60;
      if (matiz < 0) {
        matiz = matiz + 360;
      }
    }

    // Faz a troca de cor pelo caminho mais curto (evita dar a volta no círculo de cores)
    while (matiz - matizAtual > 180) {
      matiz = matiz - 360;
    }
    while (matizAtual - matiz > 180) {
      matiz = matiz + 360;
    }
    matizAtual = matiz;

    // Força da cor (limitada para o fundo continuar suave)
    let saturacaoDoVideo = 0;
    if (diferenca !== 0) {
      saturacaoDoVideo = diferenca / (1 - Math.abs(2 * luz - 1));
    }
    const saturacao = limitar(saturacaoDoVideo * 70, 24, 48);

    // Entrega as cores para o CSS (variáveis --matiz e --saturacao)
    document.body.style.setProperty("--matiz", matiz.toFixed(1));
    document.body.style.setProperty("--saturacao", saturacao.toFixed(1));

  } catch (erro) {
    leituraDeCorFalhou = true;
  }
}


/* =============================================================
   8. BARRA DE PROGRESSO
   ============================================================= */

// Pinta a barra até certo ponto. "fracao" vai de 0 (começo) a 1 (fim)
function pintarBarra(fracao) {
  fracao = limitar(fracao, 0, 1);
  preenchimento.style.width = (fracao * 100) + "%";
  bolinha.style.left = (fracao * 100) + "%";
}

// Atualiza a barra conforme o vídeo anda
function atualizarBarra() {
  if (arrastandoBarra === true) {
    return;
  }
  if (!isFinite(video.duration) || video.duration === 0) {
    return;
  }
  pintarBarra(video.currentTime / video.duration);
}

// Leva o vídeo para o ponto onde o dedo/mouse está na barra
function moverVideoParaPosicao(evento) {
  const caixa = trilho.getBoundingClientRect();
  const fracao = limitar((evento.clientX - caixa.left) / caixa.width, 0, 1);
  pintarBarra(fracao);
  if (isFinite(video.duration)) {
    video.currentTime = fracao * video.duration;
  }
}

// Terminou de arrastar
function soltarBarra() {
  if (arrastandoBarra === false) {
    return;
  }
  arrastandoBarra = false;
  barraProgresso.classList.remove("ativa");
  tela.classList.remove("arrastando-barra");
  if (video.paused === false) {
    agendarSumicoDosTextos();
  }
}


/* =============================================================
   9. TOQUES NA TELA
   - 1 toque em qualquer parte do vídeo: toca ou pausa
   - 2 toques rápidos: pula para frente (lado direito)
     ou para trás (lado esquerdo)
   ============================================================= */

// Faz o círculo (onda) abrir no ponto tocado
function criarOnda(x, y) {
  const onda = document.createElement("div");
  onda.className = "onda-toque";
  onda.style.left = x + "px";
  onda.style.top = y + "px";
  tela.appendChild(onda);

  // Quando a animação acaba, apaga a onda da página
  onda.addEventListener("animationend", function () {
    onda.remove();
  });
}

// Pula o vídeo. "lado" é "esquerda" ou "direita"; x e y é onde tocou
function pularVideo(lado, x, y) {
  const agora = Date.now();

  // Se for pulo seguido do mesmo lado, soma (+6, +12, +18...). Senão, recomeça.
  const pulosSeguidos = (agora - momentoUltimoPulo) < configuracao.msJanelaSequenciaPulos && lado === ladoAcumulado;
  if (pulosSeguidos) {
    segundosAcumulados = segundosAcumulados + configuracao.segundosDoPulo;
  } else {
    segundosAcumulados = configuracao.segundosDoPulo;
  }
  ladoAcumulado = lado;
  momentoUltimoPulo = agora;

  // Calcula o novo tempo do vídeo
  let novoTempo = video.currentTime;
  if (lado === "direita") {
    novoTempo = novoTempo + configuracao.segundosDoPulo;
  } else {
    novoTempo = novoTempo - configuracao.segundosDoPulo;
  }
  let tempoMaximo = novoTempo;
  if (isFinite(video.duration)) {
    tempoMaximo = video.duration;
  }
  video.currentTime = limitar(novoTempo, 0, tempoMaximo);

  // Onda no ponto tocado
  criarOnda(x, y);

  // Aviso "+6s" um pouco acima do dedo (sem sair da tela)
  avisoPulo.style.left = limitar(x, 50, tela.clientWidth - 50) + "px";
  avisoPulo.style.top = Math.max(44, y - 52) + "px";
  if (lado === "direita") {
    avisoPulo.textContent = "+" + segundosAcumulados + "s";
  } else {
    avisoPulo.textContent = "−" + segundosAcumulados + "s";
  }
  avisoPulo.classList.add("visivel");

  // Esconde o aviso depois de 0,75 segundo sem novos toques
  clearTimeout(temporizadorAviso);
  temporizadorAviso = setTimeout(function () {
    avisoPulo.classList.remove("visivel");
  }, 750);
}

// O que um toque simples faz
function tocarUmaVez() {
  // Guarda como o vídeo estava (para desfazer se virar um duplo toque)
  estadoAntesDoToque = { pausado: video.paused };

  if (video.paused === true) {
    video.play();    // estava pausado: toca
  } else {
    video.pause();   // estava tocando: pausa
  }
}

// Quando o dedo encosta no vídeo: guarda onde e quando
function aoEncostarNoVideo(evento) {
  if (evento.pointerType === "mouse" && evento.button !== 0) {
    return; // ignora o botão direito do mouse
  }
  inicioDoToque = { x: evento.clientX, y: evento.clientY, momento: Date.now() };
}

// Quando o dedo solta: decide se foi 1 toque, 2 toques ou pulo
function aoSoltarDoVideo(evento) {
  if (inicioDoToque === null) {
    return;
  }

  // Se mexeu muito o dedo ou demorou, não foi um toque (foi arrastar ou segurar)
  const distancia = Math.hypot(evento.clientX - inicioDoToque.x, evento.clientY - inicioDoToque.y);
  const duracao = Date.now() - inicioDoToque.momento;
  inicioDoToque = null;
  if (distancia > 12 || duracao > 600) {
    return;
  }

  // Posição do toque dentro da tela e lado (esquerda ou direita)
  const caixa = tela.getBoundingClientRect();
  const x = evento.clientX - caixa.left;
  const y = evento.clientY - caixa.top;
  let lado = "direita";
  if (x < caixa.width / 2) {
    lado = "esquerda";
  }

  const agora = Date.now();
  const estaPulandoSeguido = (agora - momentoUltimoPulo) < configuracao.msJanelaSequenciaPulos;
  const foiToqueDuplo = (agora - momentoUltimoToque) < configuracao.msJanelaDuploToque && lado === ladoUltimoToque;
  momentoUltimoToque = agora;
  ladoUltimoToque = lado;

  if (estaPulandoSeguido || foiToqueDuplo) {
    // O primeiro toque do duplo já tinha pausado/tocado o vídeo. Aqui desfazemos isso.
    if (!estaPulandoSeguido && estadoAntesDoToque !== null) {
      if (estadoAntesDoToque.pausado === true && video.paused === false) {
        video.pause();
      } else if (estadoAntesDoToque.pausado === false && video.paused === true) {
        video.play();
      }
    }
    estadoAntesDoToque = null;
    pularVideo(lado, x, y);
    return;
  }

  tocarUmaVez();
}


/* =============================================================
   10. EVENTOS DO VÍDEO E DO MOUSE
   "Evento" = alguma coisa que acontece (vídeo tocou, mouse mexeu...)
   ⚠ PARTE MAIS AVANÇADA: "pointer" são eventos que funcionam
   igual para dedo e mouse.
   ============================================================= */
function ligarEventosDoVideo() {

  // ---- Botão de play do meio da tela ----
  botaoPlay.addEventListener("click", function () {
    video.play();
  });

  // ---- O vídeo começou a tocar: esconde tudo ----
  video.addEventListener("play", function () {
    botaoPlay.classList.add("sumido");
    esconderTextos();
    ignorarMouseAte = Date.now() + configuracao.msIgnorarMouseAposPlay;
  });

  // ---- O vídeo pausou: mostra tudo ----
  video.addEventListener("pause", function () {
    clearTimeout(temporizadorTextos);
    botaoPlay.classList.remove("sumido");
    mostrarTextos();
  });

  // ---- O vídeo terminou: mostra tudo ----
  video.addEventListener("ended", function () {
    clearTimeout(temporizadorTextos);
    mostrarTextos();
  });

  // ---- O vídeo andou (acontece várias vezes por segundo) ----
  video.addEventListener("timeupdate", function () {
    if (video.currentTime >= configuracao.segundosParaLiberarBotao) {
      liberarBotao();
    }
    atualizarBarra();
  });
  video.addEventListener("loadedmetadata", atualizarBarra);
  video.addEventListener("seeked", atualizarBarra);

  // ---- Cor do fundo ----
  video.addEventListener("loadeddata", adaptarFundoAoVideo);
  video.addEventListener("seeked", adaptarFundoAoVideo);
  setInterval(adaptarFundoAoVideo, 800); // confere a cor a cada 0,8 segundo

  // ---- Toques no vídeo ----
  video.addEventListener("pointerdown", aoEncostarNoVideo);
  video.addEventListener("pointerup", aoSoltarDoVideo);
  video.addEventListener("pointercancel", function () {
    inicioDoToque = null;
  });

  // ---- Mouse passando por cima da tela (só computador) ----
  tela.addEventListener("pointermove", function (evento) {
    if (evento.pointerType !== "mouse") {
      return;
    }
    if (video.paused === true || arrastandoBarra === true) {
      return;
    }
    if (Date.now() < ignorarMouseAte) {
      return; // acabou de dar play, ignora o mouse um instante
    }
    mostrarTextos();
    agendarSumicoDosTextos();
  });

  // ---- Mouse saiu da tela: esconde ----
  tela.addEventListener("pointerleave", function (evento) {
    if (evento.pointerType === "mouse" && video.paused === false) {
      esconderTextos();
    }
  });

  // ---- Clicou fora da tela: esconde ----
  document.addEventListener("pointerdown", function (evento) {
    const clicouFora = !tela.contains(evento.target);
    if (clicouFora && video.paused === false) {
      esconderTextos();
    }
  });

  // ---- Barra de progresso: clicar e arrastar ----
  barraProgresso.addEventListener("pointerdown", function (evento) {
    if (evento.pointerType === "mouse" && evento.button !== 0) {
      return;
    }
    if (!isFinite(video.duration) || video.duration === 0) {
      return;
    }
    arrastandoBarra = true;
    barraProgresso.setPointerCapture(evento.pointerId); // continua acompanhando o dedo mesmo fora da barra
    barraProgresso.classList.add("ativa");
    tela.classList.add("arrastando-barra"); // faz os textos sumirem
    clearTimeout(temporizadorTextos);
    moverVideoParaPosicao(evento);
  });
  barraProgresso.addEventListener("pointermove", function (evento) {
    if (arrastandoBarra === true) {
      moverVideoParaPosicao(evento);
    }
  });
  barraProgresso.addEventListener("pointerup", soltarBarra);
  barraProgresso.addEventListener("pointercancel", soltarBarra);
}


/* =============================================================
   11. ESCOLHENDO O TIPO DE VÍDEO E INICIANDO O SITE
   ============================================================= */

// Vídeo em arquivo .mp4
function iniciarComMp4() {
  video.src = configuracao.videoMp4;
  video.preload = "metadata";
  ligarEventosDoVideo();

  // Se o tempo for 0, o botão já nasce liberado
  if (configuracao.segundosParaLiberarBotao <= 0) {
    liberarBotao();
  }
}

// Vídeo do YouTube (o YouTube tem os próprios controles)
function iniciarComYoutube() {
  tela.classList.add("modo-youtube");

  const iframe = document.createElement("iframe");
  iframe.src = "https://www.youtube.com/embed/" + configuracao.idYoutube + "?rel=0&playsinline=1";
  iframe.allow = "accelerometer; autoplay; encrypted-media; picture-in-picture";
  iframe.allowFullscreen = true;
  areaYoutube.appendChild(iframe);

  // Não dá para saber quando o YouTube dá play, então o botão é liberado pelo relógio
  setTimeout(liberarBotao, configuracao.segundosParaLiberarBotao * 1000);
}

// Nenhum vídeo configurado: mostra o aviso
function mostrarAvisoSemVideo() {
  tela.classList.add("sem-video");
}

// Começa tudo
function iniciarSite() {
  preencherTextos();

  if (configuracao.videoMp4 !== "") {
    iniciarComMp4();
  } else if (configuracao.idYoutube !== "") {
    iniciarComYoutube();
  } else {
    mostrarAvisoSemVideo();
  }
}

iniciarSite();
