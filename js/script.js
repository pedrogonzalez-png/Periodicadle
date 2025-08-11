let elementos = [];
let elementoAlvo = null;

const modos = {
  facil: { acertos: 0, erros: 0, tentativas: [] },
  medio: { acertos: 0, erros: 0, tentativas: [] },
  dificil: { acertos: 0, erros: 0, tentativas: [] },
};

let modoAtual = "medio";

const maxTentativasPorModo = {
  facil: 10,
  medio: 6,
  dificil: 6,
};

let modoInfinitoAtivo = false;

async function carregarElementos() {
  const resp = await fetch("js/elementos.json");
  elementos = await resp.json();
  criarTabelaPeriodica();
}

function criarTabelaPeriodica() {
  const tabela = document.getElementById("tabela-periodica");
  if (!tabela) return;

  tabela.innerHTML = "";

  const lantanideos = elementos.filter((e) =>
    e.category.toLowerCase().includes("lantanídeo")
  );
  const actinideos = elementos.filter((e) =>
    e.category.toLowerCase().includes("actinídeo")
  );

  function criarCelulaComEstilo(el) {
    const celula = document.createElement("div");
    celula.classList.add("celula-tabela");
    celula.style.border = "1px solid #444";
    celula.style.borderRadius = "5px";
    celula.style.fontSize = "12px";
    celula.style.display = "flex";
    celula.style.flexDirection = "column";
    celula.style.justifyContent = "center";
    celula.style.alignItems = "center";
    celula.style.cursor = "default";
    celula.style.userSelect = "none";
    celula.style.transition = "background-color 0.3s, border-color 0.3s";

    if (el) {
      celula.textContent = el.symbol;
      celula.title = `${el.name} (${el.symbol}) - Nº ${el.atomicNumber}`;
      celula.dataset.symbol = el.symbol;
      celula.dataset.name = el.name;
      celula.dataset.atomicNumber = el.atomicNumber;

      const categoriaClasse = el.category
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/\s+/g, "-")
        .replace(/[^\w-]/g, "");
      celula.classList.add(categoriaClasse);

      celula.style.cursor = "pointer";

      celula.addEventListener("click", () => {
        if (!document.getElementById("entrada").disabled) {
          document.getElementById("entrada").value = el.symbol;
          tentarElemento();
        }
      });
    } else {
      celula.textContent = "";
      celula.style.backgroundColor = "#111";
      celula.style.border = "none";
      celula.style.cursor = "default";
    }
    return celula;
  }

  for (let period = 1; period <= 9; period++) {
    for (let group = 1; group <= 18; group++) {
      let el = null;
      if (period <= 7) {
        el = elementos.find((e) => e.period === period && e.group === group);
      } else if (period === 8 && group >= 4 && group <= 17) {
        el = lantanideos[group - 4];
      } else if (period === 9 && group >= 4 && group <= 17) {
        el = actinideos[group - 4];
      }

      const celula = criarCelulaComEstilo(el);
      tabela.appendChild(celula);
    }
  }
}

function renderizarTentativas() {
  const tentativasDiv = document.getElementById("tentativas");
  tentativasDiv.innerHTML = "";

  ["Símbolo", "Nome", "Nº Atômico", "Grupo", "Período", "Categoria"].forEach(
    (titulo) => {
      const th = document.createElement("div");
      th.classList.add("celula", "header");
      th.textContent = titulo;
      th.style.fontWeight = "bold";
      th.style.backgroundColor = "#333";
      th.style.color = "white";
      tentativasDiv.appendChild(th);
    }
  );

  modos[modoAtual].tentativas.forEach((t) => {
    const linha = document.createElement("div");
    linha.classList.add("linha");
    linha.style.display = "grid";
    linha.style.gridTemplateColumns = "repeat(6, 1fr)";
    linha.style.gap = "4px";
    linha.style.marginBottom = "4px";

    linha.appendChild(criarCelula(t.symbol, t.symbol === elementoAlvo.symbol));
    linha.appendChild(criarCelula(t.name, t.name === elementoAlvo.name));
    linha.appendChild(
      criarCelula(t.atomicNumber, t.atomicNumber === elementoAlvo.atomicNumber)
    );
    linha.appendChild(criarCelula(t.group, t.group === elementoAlvo.group));
    linha.appendChild(criarCelula(t.period, t.period === elementoAlvo.period));
    linha.appendChild(
      criarCelula(t.category, t.category === elementoAlvo.category)
    );

    tentativasDiv.appendChild(linha);
  });

  atualizarCoresTabela();
}

function criarCelula(texto, certo) {
  const celula = document.createElement("div");
  celula.classList.add("celula");
  celula.textContent = texto !== null && texto !== undefined ? texto : "";
  celula.classList.add(certo ? "correto" : "errado");
  celula.style.padding = "6px 8px";
  celula.style.borderRadius = "4px";
  celula.style.color = "white";
  celula.style.backgroundColor = certo ? "#4caf50" : "#f44336";
  return celula;
}

function bloquearInput() {
  document.getElementById("entrada").disabled = true;
  document.getElementById("tentar").disabled = true;
}

function habilitarInput() {
  document.getElementById("entrada").disabled = false;
  document.getElementById("tentar").disabled = false;
  document.getElementById("entrada").value = "";
  document.getElementById("mensagem").textContent = "";
  document.getElementById("dica").textContent = "";
  document.getElementById("entrada").focus();
}

function atualizarPlacar() {
  document.getElementById(
    "placar"
  ).textContent = `Modo: ${modoAtual.toUpperCase()} | Acertos: ${
    modos[modoAtual].acertos
  } | Erros: ${modos[modoAtual].erros}`;
}

function atualizarCoresTabela() {
  const celulas = document.querySelectorAll("#tabela-periodica .celula-tabela");

  celulas.forEach((cel) => {
    const symbol = cel.dataset.symbol;
    if (!symbol) return;

    const tentativa = modos[modoAtual].tentativas.find(
      (t) => t.symbol === symbol
    );

    cel.classList.remove("acertou", "errou");

    if (!tentativa) {
      cel.style.borderColor = "#444";
      return;
    }

    if (tentativa.symbol === elementoAlvo.symbol) {
      cel.classList.add("acertou");
    } else {
      cel.classList.add("errou");
    }
  });
}

function tentarElemento() {
  if (document.getElementById("entrada").disabled) return;

  const entrada = document.getElementById("entrada").value.trim().toLowerCase();
  if (!entrada) return;

  const encontrado = elementos.find(
    (e) =>
      e.symbol.toLowerCase() === entrada || e.name.toLowerCase() === entrada
  );

  if (!encontrado) {
    alert("Elemento não encontrado!");
    return;
  }

  if (modos[modoAtual].tentativas.some((t) => t.symbol === encontrado.symbol)) {
    document.getElementById("mensagem").textContent =
      "Você já tentou esse elemento.";
    document.getElementById("dica").textContent = "";
    return;
  }

  modos[modoAtual].tentativas.push(encontrado);
  renderizarTentativas();

  if (encontrado.symbol === elementoAlvo.symbol) {
    modos[modoAtual].acertos++;
    atualizarPlacar();
    if (modoInfinitoAtivo) {
      modos[modoAtual].tentativas = [];
      elementoAlvo = escolherElementoAleatorio();
      renderizarTentativas();
      habilitarInput();
      atualizarCoresTabela();
      document.getElementById("mensagem").textContent =
        "🎉 Parabéns! Você acertou! Novo elemento escolhido!";
      document.getElementById("dica").textContent = gerarDica(elementoAlvo);
      salvarPlacarModoInfinito();
    } else {
      document.getElementById("mensagem").textContent =
        "🎉 Parabéns! Você acertou!";
      document.getElementById("dica").textContent = "";
      bloquearInput();
      salvarPlacarModoDiario();
    }
  } else {
    modos[modoAtual].erros++;
    atualizarPlacar();
    if (
      !modoInfinitoAtivo &&
      modos[modoAtual].tentativas.length >= maxTentativasPorModo[modoAtual]
    ) {
      document.getElementById(
        "mensagem"
      ).textContent = `Fim de jogo! O elemento era ${elementoAlvo.name} (${elementoAlvo.symbol})`;
      document.getElementById("dica").textContent = "";
      bloquearInput();
      salvarPlacarModoDiario();
    } else {
      document.getElementById("mensagem").textContent = "Tente novamente!";
      document.getElementById("dica").textContent = "";
      salvarPlacarModoInfinito();
    }
  }
}

function gerarDica(elemento) {
  return `Dica: Este elemento pertence à família "${elemento.category}".`;
}

function salvarPlacarModoDiario() {
  const hoje = new Date();
  const chave = `placarDiario_${modoAtual}_${hoje.getFullYear()}_${
    hoje.getMonth() + 1
  }_${hoje.getDate()}`;
  const dados = {
    acertos: modos[modoAtual].acertos,
    erros: modos[modoAtual].erros,
    tentativasSymbols: modos[modoAtual].tentativas.map((t) => t.symbol),
    elementoSymbol: elementoAlvo.symbol,
  };
  localStorage.setItem(chave, JSON.stringify(dados));
}

function carregarPlacarModoDiario() {
  const hoje = new Date();
  const chave = `placarDiario_${modoAtual}_${hoje.getFullYear()}_${
    hoje.getMonth() + 1
  }_${hoje.getDate()}`;
  const dadosStr = localStorage.getItem(chave);
  if (!dadosStr) return false;
  const dados = JSON.parse(dadosStr);
  modos[modoAtual].acertos = dados.acertos;
  modos[modoAtual].erros = dados.erros;
  modos[modoAtual].tentativas = dados.tentativasSymbols
    .map((sym) => elementos.find((e) => e.symbol === sym))
    .filter(Boolean);
  elementoAlvo =
    elementos.find((e) => e.symbol === dados.elementoSymbol) ||
    escolherElementoDiario();
  return true;
}

function salvarPlacarModoInfinito() {
  const chave = `placarInfinito_${modoAtual}`;
  const dados = {
    acertos: modos[modoAtual].acertos,
    erros: modos[modoAtual].erros,
    tentativasSymbols: modos[modoAtual].tentativas.map((t) => t.symbol),
    elementoSymbol: elementoAlvo.symbol,
  };
  localStorage.setItem(chave, JSON.stringify(dados));
}

function carregarPlacarModoInfinito() {
  const chave = `placarInfinito_${modoAtual}`;
  const dadosStr = localStorage.getItem(chave);
  if (!dadosStr) return false;
  const dados = JSON.parse(dadosStr);
  modos[modoAtual].acertos = dados.acertos;
  modos[modoAtual].erros = dados.erros;
  modos[modoAtual].tentativas = dados.tentativasSymbols
    .map((sym) => elementos.find((e) => e.symbol === sym))
    .filter(Boolean);
  elementoAlvo =
    elementos.find((e) => e.symbol === dados.elementoSymbol) ||
    escolherElementoAleatorio();
  return true;
}

function escolherElementoDiario() {
  const hoje = new Date();
  const seed =
    hoje.getFullYear() * 10000 + (hoje.getMonth() + 1) * 100 + hoje.getDate();
  return elementos[seed % elementos.length];
}

function escolherElementoAleatorio() {
  return elementos[Math.floor(Math.random() * elementos.length)];
}

function iniciarModoDiario() {
  modoInfinitoAtivo = false;
  const carregou = carregarPlacarModoDiario();
  if (!carregou) {
    modos[modoAtual].tentativas = [];
    modos[modoAtual].acertos = 0;
    modos[modoAtual].erros = 0;
    elementoAlvo = escolherElementoDiario();
  }
  renderizarTentativas();
  atualizarPlacar();
  habilitarInput();
  atualizarCoresTabela();
  document.getElementById(
    "mensagem"
  ).textContent = `Modo Diário iniciado (${modoAtual})`;
  document.getElementById("dica").textContent = gerarDica(elementoAlvo);
  mostrarComponentesPorModo();
}

function iniciarModoInfinito() {
  modoInfinitoAtivo = true;
  const carregou = carregarPlacarModoInfinito();
  if (!carregou) {
    modos[modoAtual].tentativas = [];
    modos[modoAtual].acertos = 0;
    modos[modoAtual].erros = 0;
    elementoAlvo = escolherElementoAleatorio();
  }
  renderizarTentativas();
  atualizarPlacar();
  habilitarInput();
  atualizarCoresTabela();
  document.getElementById(
    "mensagem"
  ).textContent = `Modo Infinito iniciado (${modoAtual})`;
  document.getElementById("dica").textContent = gerarDica(elementoAlvo);
  mostrarComponentesPorModo();
}

function mostrarComponentesPorModo() {
  const tabela = document.getElementById("tabela-periodica");
  const legenda = document.getElementById("legenda-cores");

  if (modoAtual === "facil") {
    tabela.style.display = "grid";
    legenda.style.display = "block";
  } else if (modoAtual === "medio") {
    tabela.style.display = "grid";
    legenda.style.display = "none";
  } else {
    tabela.style.display = "none";
    legenda.style.display = "none";
  }

  document.body.classList.remove("modo-facil", "modo-medio", "modo-dificil");
  document.body.classList.add(`modo-${modoAtual}`);
}

// Controle modo claro/escuro
function aplicarModoTemaSalvo() {
  const modoTema = localStorage.getItem("modoTema") || "escuro";
  if (modoTema === "claro") {
    document.body.classList.add("modo-claro");
    document.getElementById("btnToggleModo").textContent = "🌙";
  } else {
    document.body.classList.remove("modo-claro");
    document.getElementById("btnToggleModo").textContent = "☀️";
  }
}

document.getElementById("btnToggleModo").addEventListener("click", () => {
  if (document.body.classList.contains("modo-claro")) {
    document.body.classList.remove("modo-claro");
    localStorage.setItem("modoTema", "escuro");
    document.getElementById("btnToggleModo").textContent = "🌙";
  } else {
    document.body.classList.add("modo-claro");
    localStorage.setItem("modoTema", "claro");
    document.getElementById("btnToggleModo").textContent = "☀️";
  }
});

// Botões modo fácil, médio, difícil
document.querySelectorAll("#botoes-modos button").forEach((btn) => {
  btn.addEventListener("click", () => {
    modoAtual = btn.dataset.modo;
    if (modoInfinitoAtivo) iniciarModoInfinito();
    else iniciarModoDiario();
  });
});

// Botões modo diário/infinito
document.getElementById("modoDiario").addEventListener("click", () => {
  modoInfinitoAtivo = false;
  if (modoAtual) iniciarModoDiario();
});
document.getElementById("modoInfinito").addEventListener("click", () => {
  modoInfinitoAtivo = true;
  if (modoAtual) iniciarModoInfinito();
});

document.getElementById("tentar").addEventListener("click", tentarElemento);

// NOVO: Botão para resetar o jogo
function resetarJogo() {
  modos[modoAtual].acertos = 0;
  modos[modoAtual].erros = 0;
  modos[modoAtual].tentativas = [];

  const hoje = new Date();
  const chaveDiario = `placarDiario_${modoAtual}_${hoje.getFullYear()}_${
    hoje.getMonth() + 1
  }_${hoje.getDate()}`;
  const chaveInfinito = `placarInfinito_${modoAtual}`;
  localStorage.removeItem(chaveDiario);
  localStorage.removeItem(chaveInfinito);

  if (modoInfinitoAtivo) {
    elementoAlvo = escolherElementoAleatorio();
  } else {
    elementoAlvo = escolherElementoDiario();
  }

  renderizarTentativas();
  atualizarPlacar();
  atualizarCoresTabela();
  habilitarInput();
  document.getElementById("mensagem").textContent =
    "Jogo resetado! Comece novamente.";
  document.getElementById("dica").textContent = gerarDica(elementoAlvo);
}

document.getElementById("resetar").addEventListener("click", resetarJogo);

window.addEventListener("load", async () => {
  aplicarModoTemaSalvo();
  await carregarElementos();
  iniciarModoDiario();
});
