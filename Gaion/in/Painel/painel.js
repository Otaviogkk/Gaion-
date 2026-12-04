/**
 * GAION - PAINEL DO VENDEDOR & CADASTRO DE TERRENOS (painel.js)
 * Semana 3: Formulário Completo de Cadastro de Terrenos com Drag & Drop,
 *           Thumbnails com Remoção Individual, Campos Técnicos e Infraestrutura.
 */

document.addEventListener("DOMContentLoaded", () => {
  // ========================================================================
  // 1. VERIFICAÇÃO DE AUTENTICAÇÃO E PERMISSÃO DE VENDEDOR
  // ========================================================================
  const usuarioLogadoStr = localStorage.getItem("usuarioLogado");
  if (!usuarioLogadoStr) {
    alert("Você precisa fazer login para acessar o painel do vendedor.");
    window.location.href = "../../Conta/login/login.html";
    return;
  }

  const usuarioLogado = JSON.parse(usuarioLogadoStr);
  if (!usuarioLogado.is_vendedor) {
    alert("Acesso restrito. Apenas contas de Vendedor/Corretor podem acessar esta área.");
    window.location.href = "../../in/iniciar.html";
    return;
  }

  // Elementos do Toast
  const toast = document.getElementById("toastPainel");
  const toastMensagem = document.getElementById("toastMensagem");
  const toastIcone = document.getElementById("toastIcone");

  function exibirToast(mensagem, tipo = "sucesso") {
    if (!toast) return;
    toastMensagem.textContent = mensagem;
    toast.className = `toast-painel show ${tipo}`;
    toastIcone.textContent = tipo === "sucesso" ? "check_circle" : "error";

    setTimeout(() => {
      toast.classList.remove("show");
    }, 4000);
  }

  // ========================================================================
  // 2. SISTEMA DE NAVEGAÇÃO ENTRE ABAS
  // ========================================================================
  const tabBtns = document.querySelectorAll(".tab-btn");
  const tabContents = document.querySelectorAll(".tab-content");
  const btnIrCadastro = document.getElementById("btnIrCadastro");
  const btnCadastrarNovoAnuncio = document.getElementById("btnCadastrarNovoAnuncio");

  function alternarAba(tabId) {
    tabBtns.forEach(btn => {
      if (btn.getAttribute("data-tab") === tabId) {
        btn.classList.add("active");
      } else {
        btn.classList.remove("active");
      }
    });

    tabContents.forEach(content => {
      if (content.id === tabId) {
        content.classList.add("active");
      } else {
        content.classList.remove("active");
      }
    });

    // Se navegou para a aba de meus anúncios, recarrega a lista
    if (tabId === "tab-meus-anuncios") {
      carregarMeusAnuncios();
    }
  }

  tabBtns.forEach(btn => {
    btn.addEventListener("click", () => {
      const tabAlvo = btn.getAttribute("data-tab");
      alternarAba(tabAlvo);
    });
  });

  if (btnIrCadastro) {
    btnIrCadastro.addEventListener("click", () => alternarAba("tab-cadastro"));
  }

  if (btnCadastrarNovoAnuncio) {
    btnCadastrarNovoAnuncio.addEventListener("click", () => alternarAba("tab-cadastro"));
  }

  // ========================================================================
  // 3. ABA 1: MÉTRICAS, CARDS E GRÁFICO (Chart.js)
  // ========================================================================
  const valorEl = document.getElementById("valor");
  const vendidosEl = document.getElementById("vendidos");
  const vistoEl = document.getElementById("visto");

  const dropdown = document.getElementById("dropdown");
  const toggleBtn = dropdown ? dropdown.querySelector(".dropdown-toggle") : null;
  const menu = dropdown ? dropdown.querySelector(".dropdown-menu") : null;
  const items = dropdown ? dropdown.querySelectorAll(".dropdown-item") : [];

  function vh(valor) {
    return window.innerHeight * (valor / 100);
  }

  if (toggleBtn && menu) {
    toggleBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      const isExpanded = toggleBtn.getAttribute("aria-expanded") === "true";
      toggleBtn.setAttribute("aria-expanded", !isExpanded);
      menu.classList.toggle("show", !isExpanded);
    });

    document.addEventListener("click", () => {
      menu.classList.remove("show");
      toggleBtn.setAttribute("aria-expanded", "false");
    });

    dropdown.addEventListener("click", (e) => e.stopPropagation());
  }

  const dadosEstatisticas = {
    total: { valorLiquido: 90000.0, vendidos: 148, visto: 3700 },
    mes: { valorLiquido: 28000.0, vendidos: 48, visto: 700 },
    semana: { valorLiquido: 6400.0, vendidos: 12, visto: 450 },
    ontem: { valorLiquido: 980.5, vendidos: 5, visto: 200 },
    hoje: { valorLiquido: 1500.75, vendidos: 3, visto: 50 },
  };

  const ordemPeriodos = ["total", "mes", "semana", "ontem", "hoje"];
  const rotulosPeriodos = {
    total: "Total",
    mes: "Mês passado",
    semana: "Semana passada",
    ontem: "Ontem",
    hoje: "Hoje",
  };

  const textoParaChave = {
    "Total": "total",
    "Mês passado": "mes",
    "Semana passada": "semana",
    "Ontem": "ontem",
    "Hoje": "hoje",
  };

  let graficoInstancia = null;
  const canvasGrafico = document.getElementById("graficoValorLiquido");

  if (canvasGrafico) {
    const ctx = canvasGrafico.getContext("2d");
    graficoInstancia = new Chart(ctx, {
      type: "line",
      data: {
        labels: ordemPeriodos.map((p) => rotulosPeriodos[p]),
        datasets: [
          {
            label: "Valor Líquido (R$)",
            data: ordemPeriodos.map((p) => dadosEstatisticas[p].valorLiquido),
            borderColor: "#531D1A",
            backgroundColor: "rgba(83, 29, 26, 0.08)",
            fill: true,
            borderWidth: 2,
            tension: 0.35,
            pointRadius: 4,
            pointBackgroundColor: "#531D1A",
            pointHoverRadius: 6,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          title: {
            display: true,
            text: "Desempenho Financeiro de Vendas",
            color: "#310000",
            font: { size: 16, family: "'Chakra Petch', sans-serif", weight: "bold" },
            padding: { top: 0, bottom: 15 },
          },
          legend: { display: false },
          tooltip: {
            backgroundColor: "#FFFFFF",
            titleColor: "#310000",
            bodyColor: "#531D1A",
            borderColor: "#DFD2C8",
            borderWidth: 1.5,
            padding: 10,
            callbacks: {
              label: (ctx) => `R$ ${ctx.parsed.y.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}`,
            },
          },
        },
        scales: {
          x: {
            grid: { display: false },
            ticks: { color: "#732E2A" },
          },
          y: {
            grid: { color: "#F0E8E4" },
            ticks: {
              color: "#732E2A",
              callback: (v) => `R$ ${v.toLocaleString("pt-BR")}`,
            },
          },
        },
      },
    });
  }

  function atualizarMetricas(periodo) {
    const info = dadosEstatisticas[periodo];
    if (!info) return;

    if (valorEl) {
      valorEl.textContent = info.valorLiquido.toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL",
      });
    }
    if (vendidosEl) vendidosEl.textContent = info.vendidos;
    if (vistoEl) vistoEl.textContent = info.visto;

    if (graficoInstancia) {
      const idxDestaque = ordemPeriodos.indexOf(periodo);
      graficoInstancia.data.datasets[0].pointRadius = ordemPeriodos.map((_, i) =>
        i === idxDestaque ? 7 : 4
      );
      graficoInstancia.update();
    }
  }

  items.forEach((item) => {
    item.addEventListener("click", () => {
      const texto = item.textContent.trim();
      const chave = textoParaChave[texto];
      if (chave && toggleBtn) {
        toggleBtn.textContent = texto;
        menu.classList.remove("show");
        toggleBtn.setAttribute("aria-expanded", "false");
        atualizarMetricas(chave);
      }
    });
  });

  atualizarMetricas("hoje");

  // ========================================================================
  // 4. ABA 2: FORMULÁRIO DE CADASTRO DE TERRENOS (Semana 3)
  // ========================================================================
  const formCadastro = document.getElementById("formCadastroTerreno");
  const inputFotos = document.getElementById("inputFotosTerreno");
  const uploadDropzone = document.getElementById("uploadDropzone");
  const previewWrapper = document.getElementById("previewWrapper");
  const previewFotosGrid = document.getElementById("previewFotosGrid");
  const previewContador = document.getElementById("previewContador");
  const btnLimparFotos = document.getElementById("btnLimparFotos");
  const btnResetarForm = document.getElementById("btnResetarForm");
  const btnSubmitTerreno = document.getElementById("btnSubmitTerreno");

  // Campos do formulário
  const campoTitulo = document.getElementById("campoTitulo");
  const campoPreco = document.getElementById("campoPreco");
  const campoTipo = document.getElementById("campoTipo");
  const campoEndereco = document.getElementById("campoEndereco");
  const campoBairro = document.getElementById("campoBairro");
  const campoCidade = document.getElementById("campoCidade");
  const campoReferencia = document.getElementById("campoReferencia");
  const campoFrente = document.getElementById("campoFrente");
  const campoFundo = document.getElementById("campoFundo");
  const campoArea = document.getElementById("campoArea");
  const campoTestada = document.getElementById("campoTestada");
  const campoTopografia = document.getElementById("campoTopografia");
  const campoObservacoes = document.getElementById("campoObservacoes");
  const campoVendedor = document.getElementById("campoVendedor");
  const campoContato = document.getElementById("campoContato");
  const dicaCalculoArea = document.getElementById("dicaCalculoArea");

  // Pré-preenchimento dos dados do anunciante
  function preencherDadosVendedor() {
    if (campoVendedor && !campoVendedor.value) {
      campoVendedor.value = usuarioLogado.nome || "";
    }
    if (campoContato && !campoContato.value) {
      campoContato.value = usuarioLogado.telefone || "";
    }
  }
  preencherDadosVendedor();

  // 4.1. Máscara de Moeda (Preço Total)
  if (campoPreco) {
    campoPreco.addEventListener("input", (e) => {
      let valor = e.target.value.replace(/\D/g, "");
      if (!valor) {
        e.target.value = "";
        return;
      }
      valor = (parseInt(valor, 10) / 100).toFixed(2);
      const partes = valor.split(".");
      partes[0] = partes[0].replace(/\B(?=(\d{3})+(?!\d))/g, ".");
      e.target.value = `R$ ${partes.join(",")}`;
    });
  }

  // 4.2. Máscara de Telefone / WhatsApp
  if (campoContato) {
    campoContato.addEventListener("input", (e) => {
      let v = e.target.value.replace(/\D/g, "");
      if (v.length > 11) v = v.substring(0, 11);
      if (v.length > 10) {
        v = v.replace(/^(\d{2})(\d{5})(\d{4})$/, "($1) $2-$3");
      } else if (v.length > 6) {
        v = v.replace(/^(\d{2})(\d{4})(\d{0,4})$/, "($1) $2-$3");
      } else if (v.length > 2) {
        v = v.replace(/^(\d{2})(\d{0,5})$/, "($1) $2");
      }
      e.target.value = v;
    });
  }

  // 4.3. Cálculo Automático da Área (Frente × Fundo)
  function calcularArea() {
    const frente = parseFloat(campoFrente.value) || 0;
    const fundo = parseFloat(campoFundo.value) || 0;
    if (frente > 0 && fundo > 0) {
      const areaCalculada = (frente * fundo).toFixed(2);
      campoArea.value = areaCalculada;
      if (dicaCalculoArea) {
        dicaCalculoArea.textContent = `Calculado: ${frente}m × ${fundo}m = ${areaCalculada}m² (ajustável)`;
        dicaCalculoArea.style.color = "#2E7D32";
      }
    } else {
      if (dicaCalculoArea) {
        dicaCalculoArea.textContent = "Calculado automaticamente ao informar Frente e Fundo";
        dicaCalculoArea.style.color = "#A0776F";
      }
    }
  }

  if (campoFrente && campoFundo) {
    campoFrente.addEventListener("input", calcularArea);
    campoFundo.addEventListener("input", calcularArea);
  }

  // 4.4. Gerenciamento de Upload, Drag & Drop e Miniaturas (Thumbnails)
  let arquivosSelecionados = [];
  const MAX_TAMANHO_BYTES = 5 * 1024 * 1024; // 5MB
  const EXTENSOES_VALIDAS = ["image/jpeg", "image/jpg", "image/png", "image/webp"];

  // Efeitos visuais do Drag & Drop
  ["dragenter", "dragover"].forEach((evento) => {
    uploadDropzone.addEventListener(evento, (e) => {
      e.preventDefault();
      e.stopPropagation();
      uploadDropzone.classList.add("dragover");
    });
  });

  ["dragleave", "drop"].forEach((evento) => {
    uploadDropzone.addEventListener(evento, (e) => {
      e.preventDefault();
      e.stopPropagation();
      uploadDropzone.classList.remove("dragover");
    });
  });

  // Captura no drop
  uploadDropzone.addEventListener("drop", (e) => {
    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      processarArquivos(files);
    }
  });

  // Captura no clique de seleção de arquivos
  if (inputFotos) {
    inputFotos.addEventListener("change", (e) => {
      if (e.target.files && e.target.files.length > 0) {
        processarArquivos(e.target.files);
      }
    });
  }

  function processarArquivos(files) {
    let arquivosIgnorados = 0;

    Array.from(files).forEach((arquivo) => {
      // Valida tipo MIME
      if (!EXTENSOES_VALIDAS.includes(arquivo.type)) {
        arquivosIgnorados++;
        return;
      }
      // Valida tamanho
      if (arquivo.size > MAX_TAMANHO_BYTES) {
        exibirToast(`A foto "${arquivo.name}" ultrapassa o limite de 5MB.`, "erro");
        return;
      }
      // Evita duplicar o mesmo arquivo com mesmo nome e tamanho
      const jaExiste = arquivosSelecionados.some(
        (f) => f.name === arquivo.name && f.size === arquivo.size
      );
      if (!jaExiste) {
        arquivosSelecionados.push(arquivo);
      }
    });

    if (arquivosIgnorados > 0) {
      exibirToast(`${arquivosIgnorados} arquivo(s) ignorado(s). Use apenas JPG, PNG ou WEBP.`, "erro");
    }

    renderizarMiniaturas();
  }

  function renderizarMiniaturas() {
    previewFotosGrid.innerHTML = "";

    if (arquivosSelecionados.length === 0) {
      previewWrapper.classList.remove("active");
      previewContador.textContent = "0 foto(s) selecionada(s)";
      if (inputFotos) inputFotos.value = "";
      return;
    }

    previewWrapper.classList.add("active");
    previewContador.textContent = `${arquivosSelecionados.length} foto(s) selecionada(s)`;

    arquivosSelecionados.forEach((arquivo, index) => {
      const card = document.createElement("div");
      card.className = "preview-card";

      const urlObj = URL.createObjectURL(arquivo);

      card.innerHTML = `
        <img src="${urlObj}" alt="Preview ${arquivo.name}">
        ${index === 0 ? '<span class="preview-badge-capa">Capa</span>' : ""}
        <button type="button" class="btn-remover-foto" title="Remover esta foto" data-index="${index}">&times;</button>
      `;

      // Botão de remoção individual
      const btnRemover = card.querySelector(".btn-remover-foto");
      btnRemover.addEventListener("click", (e) => {
        e.stopPropagation();
        removerFoto(index);
      });

      previewFotosGrid.appendChild(card);
    });
  }

  function removerFoto(index) {
    arquivosSelecionados.splice(index, 1);
    renderizarMiniaturas();
    exibirToast("Foto removida da seleção.", "sucesso");
  }

  if (btnLimparFotos) {
    btnLimparFotos.addEventListener("click", () => {
      arquivosSelecionados = [];
      renderizarMiniaturas();
      exibirToast("Todas as fotos foram removidas.", "sucesso");
    });
  }

  // 4.5. Limpar Formulário Completo
  if (btnResetarForm) {
    btnResetarForm.addEventListener("click", () => {
      if (confirm("Tem certeza que deseja limpar todos os campos do formulário?")) {
        formCadastro.reset();
        arquivosSelecionados = [];
        renderizarMiniaturas();
        preencherDadosVendedor();
        if (dicaCalculoArea) {
          dicaCalculoArea.textContent = "Calculado automaticamente ao informar Frente e Fundo";
          dicaCalculoArea.style.color = "#A0776F";
        }
        exibirToast("Formulário reiniciado.", "sucesso");
      }
    });
  }

  // 4.6. Submissão do Formulário de Cadastro (POST /api/terrenos)
  if (formCadastro) {
    formCadastro.addEventListener("submit", async (e) => {
      e.preventDefault();

      // Validação de fotos
      if (arquivosSelecionados.length === 0) {
        exibirToast("Selecione pelo menos 1 foto do terreno antes de enviar.", "erro");
        uploadDropzone.scrollIntoView({ behavior: "smooth", block: "center" });
        return;
      }

      // Validações básicas de campos obrigatórios
      if (!campoTitulo.value.trim()) {
        exibirToast("Informe o título do anúncio.", "erro");
        campoTitulo.focus();
        return;
      }
      if (!campoPreco.value.trim()) {
        exibirToast("Informe o preço total do terreno.", "erro");
        campoPreco.focus();
        return;
      }
      if (!campoTipo.value) {
        exibirToast("Selecione a categoria do terreno.", "erro");
        campoTipo.focus();
        return;
      }
      if (!campoEndereco.value.trim() || !campoCidade.value.trim()) {
        exibirToast("Preencha o endereço completo e a cidade.", "erro");
        campoEndereco.focus();
        return;
      }
      if (!campoArea.value || parseFloat(campoArea.value) <= 0) {
        exibirToast("Informe as dimensões ou área válida do terreno.", "erro");
        campoArea.focus();
        return;
      }
      if (!campoTopografia.value) {
        exibirToast("Selecione a topografia do terreno.", "erro");
        campoTopografia.focus();
        return;
      }

      // Desabilita botão e exibe feedback de carregamento
      const textoOriginal = btnSubmitTerreno.innerHTML;
      btnSubmitTerreno.disabled = true;
      btnSubmitTerreno.innerHTML = `
        <span class="material-symbols-outlined spin">progress_activity</span>
        <span>Publicando anúncio e enviando fotos...</span>
      `;

      // Monta o FormData multipart
      const formData = new FormData();
      formData.append("id_usuario", usuarioLogado.id);
      formData.append("titulo", campoTitulo.value.trim());
      formData.append("price", campoPreco.value.trim());
      formData.append("terrainType", campoTipo.value);
      formData.append("address", campoEndereco.value.trim());
      formData.append("neighborhood", campoBairro.value.trim());
      formData.append("city", campoCidade.value.trim());
      formData.append("reference", campoReferencia.value.trim());
      formData.append("front", campoFrente.value.trim());
      formData.append("depth", campoFundo.value.trim());
      formData.append("area", campoArea.value.trim());
      formData.append("topography", campoTopografia.value);
      // Testada: usa o valor do campo próprio; se vazio, usa a frente como fallback
      const testadaValor = campoTestada && campoTestada.value.trim()
        ? campoTestada.value.trim()
        : campoFrente.value.trim();
      formData.append("frontage", testadaValor);
      formData.append("observations", campoObservacoes.value.trim());
      formData.append("seller", campoVendedor.value.trim());
      formData.append("contact", campoContato.value.trim());

      // Coleta itens selecionados de infraestrutura
      const checkboxesInfra = document.querySelectorAll(
        'input[name="infraestrutura_itens"]:checked'
      );
      const infraArray = Array.from(checkboxesInfra).map((cb) => cb.value);
      formData.append("infraestrutura", infraArray.join(", "));

      // Anexa todas as imagens validadas
      arquivosSelecionados.forEach((arquivo) => {
        formData.append("images", arquivo);
      });

      try {
        let resposta;
        // Usa o utilitário autenticado authFetch se disponível
        if (typeof window.authFetch === "function") {
          resposta = await window.authFetch("/api/terrenos", {
            method: "POST",
            body: formData,
          });
        } else {
          const token = localStorage.getItem("gaion_token");
          resposta = await fetch("http://localhost:5000/api/terrenos", {
            method: "POST",
            headers: token ? { Authorization: `Bearer ${token}` } : {},
            body: formData,
          });
        }

        if (!resposta) {
          throw new Error("Não foi possível conectar à API.");
        }

        const data = await resposta.json();

        if (resposta.ok && data.sucesso !== false) {
          exibirToast("🎉 Terreno cadastrado com sucesso no marketplace!", "sucesso");

          // Limpa o formulário e miniaturas
          formCadastro.reset();
          arquivosSelecionados = [];
          renderizarMiniaturas();
          preencherDadosVendedor();

          // Alterna para a aba de "Meus Terrenos"
          setTimeout(() => {
            alternarAba("tab-meus-anuncios");
          }, 1200);
        } else {
          exibirToast(data.mensagem || "Erro ao cadastrar terreno.", "erro");
        }
      } catch (erro) {
        console.error("Erro na publicação do terreno:", erro);
        exibirToast("Falha na comunicação com o servidor ao cadastrar.", "erro");
      } finally {
        btnSubmitTerreno.disabled = false;
        btnSubmitTerreno.innerHTML = textoOriginal;
      }
    });
  }

  // ========================================================================
  // 5. ABA 3: LISTAGEM DE MEUS TERRENOS CADASTRADOS
  // ========================================================================
  const meusAnunciosGrid = document.getElementById("meusAnunciosGrid");
  const totalMeusAnunciosBadge = document.getElementById("totalMeusAnunciosBadge");

  async function carregarMeusAnuncios() {
    if (!meusAnunciosGrid) return;

    meusAnunciosGrid.innerHTML = `
      <div class="meus-anuncios-loading">
        <span class="material-symbols-outlined spin">progress_activity</span>
        <p>Buscando seus lotes cadastrados...</p>
      </div>
    `;

    try {
      let resposta;
      if (typeof window.authFetch === "function") {
        resposta = await window.authFetch("/api/terrenos/meus-anuncios");
      } else {
        const token = localStorage.getItem("gaion_token");
        resposta = await fetch("http://localhost:5000/api/terrenos/meus-anuncios", {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        });
      }

      if (!resposta || !resposta.ok) {
        // Fallback: busca rota pública de terrenos e filtra pelo usuário local
        const respPublica = await fetch("http://localhost:5000/api/terrenos");
        if (respPublica.ok) {
          const dadosPublicos = await respPublica.json();
          const meusFiltrados = dadosPublicos.filter(
            (t) => t.id_usuario === usuarioLogado.id
          );
          renderizarListaMeusAnuncios(meusFiltrados);
          return;
        }
        throw new Error("Falha ao carregar anúncios.");
      }

      const data = await resposta.json();
      const lista = data.terrenos || (Array.isArray(data) ? data : []);
      renderizarListaMeusAnuncios(lista);
    } catch (erro) {
      console.warn("Aviso ao carregar anúncios do backend:", erro);
      meusAnunciosGrid.innerHTML = `
        <div class="meus-anuncios-vazio">
          <span class="material-symbols-outlined" style="font-size: 3rem; color: #732E2A; margin-bottom: 10px;">error_outline</span>
          <p>Não foi possível carregar os anúncios do servidor.</p>
          <button type="button" class="btn-secundario" onclick="location.reload()" style="margin-top: 10px;">Tentar Novamente</button>
        </div>
      `;
    }
  }

  function renderizarListaMeusAnuncios(lista) {
    if (totalMeusAnunciosBadge) {
      totalMeusAnunciosBadge.textContent = lista.length;
    }

    if (!lista || lista.length === 0) {
      meusAnunciosGrid.innerHTML = `
        <div class="meus-anuncios-vazio">
          <span class="material-symbols-outlined" style="font-size: 3.5rem; color: #DFD2C8; margin-bottom: 12px;">holiday_village</span>
          <h3 style="font-size: 1.25rem; color: #310000; margin: 0 0 6px 0;">Nenhum terreno cadastrado ainda</h3>
          <p style="color: #732E2A; margin: 0 0 16px 0;">Cadastre seu primeiro imóvel e alcance compradores em toda a região.</p>
          <button type="button" class="btn-novo-terreno" onclick="document.getElementById('tabBtnCadastro').click()">
            <span class="material-symbols-outlined">add_circle</span>
            Cadastrar Meu Primeiro Terreno
          </button>
        </div>
      `;
      return;
    }

    meusAnunciosGrid.innerHTML = "";

    lista.forEach((item) => {
      const card = document.createElement("div");
      card.className = "anuncio-card-item";

      let precoFormatado = item.preco || "Sob Consulta";
      if (precoFormatado && !precoFormatado.toString().includes("R$")) {
        precoFormatado = `R$ ${precoFormatado}`;
      }

      const fotoCapa = item.imagem || (item.imagens && item.imagens[0]) || "../../imagens/fundo.png";

      card.innerHTML = `
        <div class="anuncio-thumb-wrapper">
          <img src="${fotoCapa}" alt="${item.titulo || 'Terreno Gaion'}" onerror="this.src='../../imagens/fundo.png'">
          <span class="anuncio-badge-preco">${precoFormatado}</span>
        </div>

        <div class="anuncio-corpo">
          <span class="anuncio-tipo-tag">${item.tipo || 'Loteamento'}</span>
          <h3 class="anuncio-titulo">${item.titulo || item.endereco || 'Terreno Anunciado'}</h3>
          <div class="anuncio-localizacao">
            <span class="material-symbols-outlined" style="font-size: 1rem; color: #531D1A;">location_on</span>
            <span>${item.cidade ? item.cidade : 'Localização sob consulta'}</span>
          </div>

          <div class="anuncio-specs">
            <div class="spec-item">
              <span class="spec-rotulo">Área</span>
              <span class="spec-valor">${item.area ? item.area + ' m²' : '-'}</span>
            </div>
            <div class="spec-item">
              <span class="spec-rotulo">Frente</span>
              <span class="spec-valor">${item.frente ? item.frente + ' m' : '-'}</span>
            </div>
            <div class="spec-item">
              <span class="spec-rotulo">Topografia</span>
              <span class="spec-valor">${item.topografia || 'Plano'}</span>
            </div>
          </div>
        </div>
      `;

      card.addEventListener("click", () => {
        if (item.id) {
          window.location.href = `../detalhes/detalhes.html?id=${item.id}`;
        }
      });

      meusAnunciosGrid.appendChild(card);
    });
  }

  // Carrega contagem inicial de anúncios
  carregarMeusAnuncios();
});
