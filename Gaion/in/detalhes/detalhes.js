// Lê o ID da URL
const urlParams = new URLSearchParams(window.location.search);
let id = urlParams.get("id");
console.log("ID recebido na URL:", id);

if (id && id.startsWith("terreno-")) {
  id = id.split("-")[1];
}

// Estado global da galeria, zoom e mapa
let fotosGaleria = [];
let fotoAtualIndex = 0;
let mapaLeaflet = null;
let zoomNivel = 1;
let panX = 0;
let panY = 0;
let isDragging = false;
let startX = 0;
let startY = 0;
let dadosTerrenoGlobal = null;

// Helper DOM
function setTextContent(idElemento, texto) {
  const el = document.getElementById(idElemento);
  if (el) el.textContent = texto ?? "-";
}

function setSrc(idElemento, src) {
  const el = document.getElementById(idElemento);
  if (el) el.src = src;
}

function showToast(mensagem) {
  const toast = document.getElementById("toast-notificacao");
  if (!toast) return;
  toast.textContent = mensagem;
  toast.classList.add("visivel");
  setTimeout(() => toast.classList.remove("visivel"), 3000);
}

// Mapeia ícones para os valores exatos cadastrados no painel (painel.html)
// Valores possíveis: "Água Encanada", "Rede Elétrica", "Asfalto / Pavimentação",
// "Rede de Esgoto", "Iluminação Pública", "Murado / Cercado", "Condomínio Fechado",
// "Escritura e Registro"
function obterIconeCaracteristica(texto) {
  const t = texto.toLowerCase();
  if (t.includes("água") || t.includes("agua") || t.includes("encanad")) return "water_drop";
  if (t.includes("elétrica") || t.includes("eletrica") || t.includes("rede elét") || t.includes("rede elet") || t.includes("energia")) return "bolt";
  if (t.includes("asfalto") || t.includes("paviment") || t.includes("calçad") || t.includes("calcad")) return "add_road";
  if (t.includes("esgoto") || t.includes("saneamento")) return "plumbing";
  if (t.includes("ilumin") || t.includes("pública") || t.includes("publica")) return "wb_incandescent";
  if (t.includes("murado") || t.includes("cercado") || t.includes("muro") || t.includes("cerca")) return "fence";
  if (t.includes("condomín") || t.includes("condomi") || t.includes("fechado")) return "security";
  if (t.includes("escritura") || t.includes("registro") || t.includes("matrícula") || t.includes("matricula")) return "verified";
  return "check_circle";
}

// RENDERIZAÇÃO DAS CARACTERÍSTICAS DINÂMICAS DO LOTE
// Regra: Somente aparecem as características que o terreno realmente possuir!
function renderizarCaracteristicasDinamicas(infraestruturaStr) {
  const card = document.getElementById("card-caracteristicas");
  const lista = document.getElementById("lista-caracteristicas");

  if (!card || !lista) return;

  // Limpa conteúdo anterior
  lista.innerHTML = "";

  if (!infraestruturaStr || !infraestruturaStr.trim()) {
    // Se o terreno não possuir nenhuma característica cadastrada, esconde o card
    card.style.display = "none";
    return;
  }

  // Separa por vírgula e remove espaços extras
  const itens = infraestruturaStr
    .split(",")
    .map((item) => item.trim())
    .filter((item) => item.length > 0);

  if (itens.length === 0) {
    card.style.display = "none";
    return;
  }

  // Mostra o card e adiciona apenas as características existentes
  card.style.display = "flex";

  itens.forEach((item) => {
    const icone = obterIconeCaracteristica(item);
    const tag = document.createElement("div");
    tag.className = "caracteristica-tag";
    tag.innerHTML = `
      <span class="material-symbols-outlined">${icone}</span>
      <span>${item}</span>
    `;
    lista.appendChild(tag);
  });
}

// GALERIA DE FOTOS E CARROSSEL DINÂMICO
function inicializarGaleria(imagens, imagemPrincipal) {
  fotosGaleria = [];

  if (Array.isArray(imagens) && imagens.length > 0) {
    fotosGaleria = imagens;
  } else if (imagemPrincipal) {
    fotosGaleria = [imagemPrincipal];
  } else {
    fotosGaleria = ["/Gaion/imagens/placeholder.png"];
  }

  // Corrige caminhos relativos para porta 5000 se necessário
  fotosGaleria = fotosGaleria.map((src) => {
    if (src.startsWith("/") && window.location.port !== "5000") {
      return `http://localhost:5000${src}`;
    }
    return src;
  });

  fotoAtualIndex = 0;
  exibirFoto(0);

  // Miniaturas
  const miniaturasRow = document.getElementById("miniaturas-row");
  const btnPrev = document.getElementById("btn-prev");
  const btnNext = document.getElementById("btn-next");
  const contador = document.getElementById("galeria-contador");

  if (miniaturasRow) {
    miniaturasRow.innerHTML = "";

    if (fotosGaleria.length > 1) {
      miniaturasRow.style.display = "flex";
      if (btnPrev) btnPrev.style.display = "flex";
      if (btnNext) btnNext.style.display = "flex";
      if (contador) contador.style.display = "block";

      fotosGaleria.forEach((src, idx) => {
        const thumb = document.createElement("div");
        thumb.className = `miniatura-thumb ${idx === 0 ? "ativa" : ""}`;
        thumb.innerHTML = `<img src="${src}" alt="Miniatura ${idx + 1}">`;
        thumb.addEventListener("click", () => exibirFoto(idx));
        miniaturasRow.appendChild(thumb);
      });
    } else {
      // Apenas 1 foto: esconde setas, miniaturas e contador
      miniaturasRow.style.display = "none";
      if (btnPrev) btnPrev.style.display = "none";
      if (btnNext) btnNext.style.display = "none";
      if (contador) contador.style.display = "none";
    }
  }

  if (btnPrev) {
    btnPrev.onclick = (e) => {
      e.stopPropagation();
      const novoIndex = fotoAtualIndex - 1 < 0 ? fotosGaleria.length - 1 : fotoAtualIndex - 1;
      exibirFoto(novoIndex);
    };
  }

  if (btnNext) {
    btnNext.onclick = (e) => {
      e.stopPropagation();
      const novoIndex = fotoAtualIndex + 1 >= fotosGaleria.length ? 0 : fotoAtualIndex + 1;
      exibirFoto(novoIndex);
    };
  }

  // Clique na foto principal abre o zoom
  const imgGrande = document.getElementById("imagem-grande");
  const btnAbrirZoom = document.getElementById("btn-abrir-zoom");

  if (imgGrande) imgGrande.onclick = () => abrirModalZoom();
  if (btnAbrirZoom) btnAbrirZoom.onclick = () => abrirModalZoom();
}

function exibirFoto(index) {
  if (index < 0 || index >= fotosGaleria.length) return;
  fotoAtualIndex = index;

  const imgGrande = document.getElementById("imagem-grande");
  if (imgGrande) {
    imgGrande.src = fotosGaleria[index];
  }

  const contador = document.getElementById("galeria-contador");
  if (contador) {
    contador.textContent = `${index + 1} / ${fotosGaleria.length}`;
  }

  const thumbs = document.querySelectorAll(".miniatura-thumb");
  thumbs.forEach((th, i) => {
    if (i === index) {
      th.classList.add("ativa");
      th.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
    } else {
      th.classList.remove("ativa");
    }
  });

  const zoomImg = document.getElementById("zoom-img");
  if (zoomImg) {
    zoomImg.src = fotosGaleria[index];
  }

  const modalContador = document.getElementById("modal-zoom-contador");
  if (modalContador) {
    modalContador.textContent = `Foto ${index + 1} de ${fotosGaleria.length}`;
  }
}

// MODAL DE ZOOM (LIGHTBOX COM ZOOM E PAN)
function abrirModalZoom() {
  const modal = document.getElementById("modal-zoom");
  if (!modal) return;
  modal.classList.add("ativo");
  document.body.style.overflow = "hidden";
  resetarZoom();
  exibirFoto(fotoAtualIndex);
}

function fecharModalZoom() {
  const modal = document.getElementById("modal-zoom");
  if (!modal) return;
  modal.classList.remove("ativo");
  document.body.style.overflow = "";
  resetarZoom();
}

function resetarZoom() {
  zoomNivel = 1;
  panX = 0;
  panY = 0;
  aplicarTransformacao();
}

function aplicarTransformacao() {
  const zoomImg = document.getElementById("zoom-img");
  if (zoomImg) {
    zoomImg.style.transform = `translate(${panX}px, ${panY}px) scale(${zoomNivel})`;
  }
}

function ajustarZoom(delta) {
  zoomNivel = Math.min(Math.max(zoomNivel + delta, 0.8), 3.5);
  if (zoomNivel === 1) {
    panX = 0;
    panY = 0;
  }
  aplicarTransformacao();
}

// Configuração de eventos do modal de zoom
document.addEventListener("DOMContentLoaded", () => {
  const btnZoomIn = document.getElementById("zoom-in");
  const btnZoomOut = document.getElementById("zoom-out");
  const btnZoomReset = document.getElementById("zoom-reset");
  const btnZoomClose = document.getElementById("zoom-close");
  const modalPrev = document.getElementById("modal-prev");
  const modalNext = document.getElementById("modal-next");
  const zoomViewport = document.getElementById("zoom-viewport");

  if (btnZoomIn) btnZoomIn.onclick = () => ajustarZoom(0.3);
  if (btnZoomOut) btnZoomOut.onclick = () => ajustarZoom(-0.3);
  if (btnZoomReset) btnZoomReset.onclick = () => resetarZoom();
  if (btnZoomClose) btnZoomClose.onclick = () => fecharModalZoom();

  if (modalPrev) {
    modalPrev.onclick = (e) => {
      e.stopPropagation();
      const novoIndex = fotoAtualIndex - 1 < 0 ? fotosGaleria.length - 1 : fotoAtualIndex - 1;
      exibirFoto(novoIndex);
    };
  }

  if (modalNext) {
    modalNext.onclick = (e) => {
      e.stopPropagation();
      const novoIndex = fotoAtualIndex + 1 >= fotosGaleria.length ? 0 : fotoAtualIndex + 1;
      exibirFoto(novoIndex);
    };
  }

  if (zoomViewport) {
    zoomViewport.addEventListener(
      "wheel",
      (e) => {
        e.preventDefault();
        ajustarZoom(e.deltaY < 0 ? 0.2 : -0.2);
      },
      { passive: false }
    );

    zoomViewport.addEventListener("mousedown", (e) => {
      if (zoomNivel <= 1) return;
      isDragging = true;
      startX = e.clientX - panX;
      startY = e.clientY - panY;
      zoomViewport.classList.add("arrastando");
    });

    window.addEventListener("mousemove", (e) => {
      if (!isDragging) return;
      panX = e.clientX - startX;
      panY = e.clientY - startY;
      aplicarTransformacao();
    });

    window.addEventListener("mouseup", () => {
      if (isDragging) {
        isDragging = false;
        zoomViewport.classList.remove("arrastando");
      }
    });

    zoomViewport.addEventListener("dblclick", () => {
      if (zoomNivel > 1) {
        resetarZoom();
      } else {
        zoomNivel = 2;
        aplicarTransformacao();
      }
    });
  }

  window.addEventListener("keydown", (e) => {
    const modal = document.getElementById("modal-zoom");
    if (!modal || !modal.classList.contains("ativo")) return;
    if (e.key === "Escape") fecharModalZoom();
    if (e.key === "ArrowLeft") {
      const novoIndex = fotoAtualIndex - 1 < 0 ? fotosGaleria.length - 1 : fotoAtualIndex - 1;
      exibirFoto(novoIndex);
    }
    if (e.key === "ArrowRight") {
      const novoIndex = fotoAtualIndex + 1 >= fotosGaleria.length ? 0 : fotoAtualIndex + 1;
      exibirFoto(novoIndex);
    }
  });

  // Botão Favoritar no painel extras
  const btnFavoritar = document.getElementById("btn-favoritar");
  if (btnFavoritar) {
    btnFavoritar.onclick = () => {
      if (!dadosTerrenoGlobal) return;
      let favoritos = JSON.parse(localStorage.getItem("gaion_favoritos") || "[]");
      const idNum = String(dadosTerrenoGlobal.id);
      const index = favoritos.findIndex((item) => String(item.id) === idNum);

      if (index >= 0) {
        favoritos.splice(index, 1);
        showToast("Terreno removido dos favoritos.");
      } else {
        favoritos.push({
          id: dadosTerrenoGlobal.id,
          titulo: dadosTerrenoGlobal.titulo,
          preco: dadosTerrenoGlobal.preco,
          cidade: dadosTerrenoGlobal.cidade,
          imagem: fotosGaleria[0],
        });
        showToast("Terreno salvo nos favoritos!");
      }

      localStorage.setItem("gaion_favoritos", JSON.stringify(favoritos));
    };
  }
});

// MAPA INTERATIVO (LEAFLET.JS)
function inicializarMapa(t) {
  const container = document.getElementById("mapa-terreno");
  if (!container || typeof L === "undefined") return;

  // Coordenadas padrão da cidade de Picos - PI
  let lat = -7.0772;
  let lng = -41.4673;

  const bairroLower = (t.bairro || "").toLowerCase();
  if (bairroLower.includes("junco")) {
    lat = -7.0855;
    lng = -41.4725;
  } else if (bairroLower.includes("ipueiras")) {
    lat = -7.0620;
    lng = -41.4580;
  } else if (bairroLower.includes("varzea") || bairroLower.includes("várzea")) {
    lat = -7.0735;
    lng = -41.4610;
  }

  if (mapaLeaflet) {
    mapaLeaflet.remove();
    mapaLeaflet = null;
  }

  mapaLeaflet = L.map("mapa-terreno", {
    center: [lat, lng],
    zoom: 15,
    scrollWheelZoom: false,
  });

  // Esri World Street Map (gratuito, sem necessidade de API key e sem bloqueio em localhost)
  L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}", {
    maxZoom: 19,
    attribution: 'Tiles &copy; Esri &mdash; Esri, HERE, Garmin, OpenStreetMap contributors | Gaion',
  }).addTo(mapaLeaflet);

  // Marcador vinho Gaion
  const markerIcon = L.divIcon({
    className: "gaion-pin",
    html: `
      <div style="
        background: #531D1A;
        width: 32px;
        height: 32px;
        border-radius: 50% 50% 50% 0;
        transform: rotate(-45deg);
        border: 2px solid white;
        box-shadow: 0 3px 8px rgba(0,0,0,0.3);
        display: flex;
        align-items: center;
        justify-content: center;
      ">
        <span class="material-symbols-outlined" style="transform: rotate(45deg); font-size: 18px; color: white;">location_on</span>
      </div>
    `,
    iconSize: [32, 32],
    iconAnchor: [16, 32],
    popupAnchor: [0, -32],
  });

  const titulo = t.titulo || "Terreno";
  const local = [t.endereco, t.bairro, t.cidade].filter(Boolean).join(" - ");

  L.marker([lat, lng], { icon: markerIcon })
    .addTo(mapaLeaflet)
    .bindPopup(`<b>${titulo}</b><br>${local}`);

  setTextContent("mapa-endereco-texto", local || "Localização aproximada em Picos - PI");

  const btnGmaps = document.getElementById("btn-gmaps");
  if (btnGmaps) {
    btnGmaps.href = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(local || "Picos PI")}`;
  }

  setTimeout(() => {
    if (mapaLeaflet) mapaLeaflet.invalidateSize();
  }, 300);
}

function rolarParaMapa() {
  const mapaEl = document.getElementById("secao-mapa");
  if (mapaEl) {
    mapaEl.scrollIntoView({ behavior: "smooth", block: "center" });
  }
}

// CARREGAMENTO PRINCIPAL DOS DADOS DO TERRENO
if (id) {
  const baseUrl = window.location.port === "5000" ? "" : "http://localhost:5000";
  fetch(`${baseUrl}/api/terrenos/${id}`)
    .then((response) => {
      if (!response.ok) {
        throw new Error("Terreno não encontrado");
      }
      return response.json();
    })
    .then((p) => {
      dadosTerrenoGlobal = p;
      setTextContent("titulo-terreno", p.titulo || `Terreno em ${p.cidade || "Picos"}`);

      const localCabecalho =
        [p.bairro, p.cidade].filter(Boolean).join(" - ") || p.cidade || "Localização não informada";
      setTextContent("local-cabecalho", localCabecalho);
      setTextContent("endereco-cabecalho", p.endereco || "");

      setTextContent("area", p.area || "-");

      let precoTexto = p.preco || "-";
      if (precoTexto !== "-" && !precoTexto.toString().includes("R$")) {
        precoTexto = `R$ ${precoTexto}`;
      }
      setTextContent("preco", precoTexto);

      // Galeria
      inicializarGaleria(p.imagens, p.imagem);

      setTextContent("comprimento", p.comprimento || p.fundo || "-");
      setTextContent("largura", p.largura || p.frente || "-");
      setTextContent("tipo", p.tipo || "-");

      setTextContent("bairro", p.bairro || "-");
      setTextContent("cidade", p.cidade || "-");
      setTextContent("endereco", p.endereco || "-");
      setTextContent("referencia", p.referencia || "-");
      setTextContent("testada", p.testada || "-");
      setTextContent("topografia", p.topografia || "-");
      setTextContent("vendedor", p.vendedor || "-");
      setTextContent("contato", p.contato || "-");
      setTextContent("observacoes", p.observacoes || "-");

      // CARACTERÍSTICAS DO LOTE: DINÂMICO
      renderizarCaracteristicasDinamicas(p.infraestrutura);

      // MAPA INTERATIVO
      inicializarMapa(p);
    })
    .catch((error) => {
      console.error(error);
      // Fallback gracioso para testes/desenvolvimento
      const fallback = {
        id: id,
        titulo: "Terreno Residencial",
        cidade: "Picos",
        bairro: "Junco",
        endereco: "Rua Projetada",
        preco: "135.000",
        area: "360",
        frente: "12",
        fundo: "30",
        testada: "12",
        topografia: "Plano",
        tipo: "Residencial",
        vendedor: "Carlos Silva",
        contato: "(89) 99412-4419",
        observacoes: "Ótima oportunidade em bairro nobre.",
        infraestrutura: "Água Encanada, Rede Elétrica, Asfalto / Pavimentação, Escritura e Registro",
        imagem: "https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1200&q=80",
        imagens: [
          "https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1200&q=80",
          "https://images.unsplash.com/photo-1524813686514-a57563d77d61?auto=format&fit=crop&w=1200&q=80",
        ],
      };
      dadosTerrenoGlobal = fallback;
      setTextContent("titulo-terreno", fallback.titulo);
      setTextContent("local-cabecalho", `${fallback.bairro} - ${fallback.cidade}`);
      setTextContent("endereco-cabecalho", fallback.endereco);
      setTextContent("area", fallback.area);
      setTextContent("preco", `R$ ${fallback.preco}`);
      inicializarGaleria(fallback.imagens, fallback.imagem);
      setTextContent("comprimento", fallback.fundo);
      setTextContent("largura", fallback.frente);
      setTextContent("tipo", fallback.tipo);
      setTextContent("bairro", fallback.bairro);
      setTextContent("cidade", fallback.cidade);
      setTextContent("endereco", fallback.endereco);
      setTextContent("testada", fallback.testada);
      setTextContent("topografia", fallback.topografia);
      setTextContent("vendedor", fallback.vendedor);
      setTextContent("contato", fallback.contato);
      setTextContent("observacoes", fallback.observacoes);
      renderizarCaracteristicasDinamicas(fallback.infraestrutura);
      inicializarMapa(fallback);
    });
} else {
  // Se não houver ID na URL, carrega o layout de visualização demonstrativo
  const demo = {
    id: "1",
    titulo: "Terreno em Picos",
    cidade: "Picos",
    bairro: "Junco",
    endereco: "Avenida Principal",
    preco: "120.000",
    area: "300",
    frente: "10",
    fundo: "30",
    testada: "10",
    topografia: "Plano",
    tipo: "Residencial",
    vendedor: "Gaion Imóveis",
    contato: "(89) 99412-4419",
    observacoes: "Lote bem localizado com documentação regular.",
    infraestrutura: "Água Encanada, Rede Elétrica, Asfalto / Pavimentação",
    imagem: "https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1200&q=80",
    imagens: [
      "https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1524813686514-a57563d77d61?auto=format&fit=crop&w=1200&q=80",
    ],
  };
  dadosTerrenoGlobal = demo;
  setTextContent("titulo-terreno", demo.titulo);
  setTextContent("local-cabecalho", `${demo.bairro} - ${demo.cidade}`);
  setTextContent("endereco-cabecalho", demo.endereco);
  setTextContent("area", demo.area);
  setTextContent("preco", `R$ ${demo.preco}`);
  inicializarGaleria(demo.imagens, demo.imagem);
  setTextContent("comprimento", demo.fundo);
  setTextContent("largura", demo.frente);
  setTextContent("tipo", demo.tipo);
  setTextContent("bairro", demo.bairro);
  setTextContent("cidade", demo.cidade);
  setTextContent("endereco", demo.endereco);
  setTextContent("testada", demo.testada);
  setTextContent("topografia", demo.topografia);
  setTextContent("vendedor", demo.vendedor);
  setTextContent("contato", demo.contato);
  setTextContent("observacoes", demo.observacoes);
  renderizarCaracteristicasDinamicas(demo.infraestrutura);
  inicializarMapa(demo);
}

// DIRECIONA O CLIENTE VIA WHATSAPP (AÇÃO PRINCIPAL)
window.comprar = function () {
  const t = dadosTerrenoGlobal || {};
  let telefone = (t.contato || "558994124419").replace(/\D/g, "");
  if (!telefone.startsWith("55")) {
    telefone = "55" + telefone;
  }
  const titulo = t.titulo || "Terreno";
  const preco = t.preco || "";
  const mensagem = `Olá! Fiquei interessado no terreno "${titulo}" anunciado no Gaion por ${preco} e gostaria de mais informações.`;

  window.open("https://wa.me/" + telefone + "?text=" + encodeURIComponent(mensagem), "_blank");
};
