const ITEMS_PER_PAGE = 12;

const removeAcentos = (str) =>
  str ? str.normalize("NFD").replace(/[\u0300-\u036f]/g, "") : "";

const levenshtein = (a, b) => {
  if (a.length === 0) return b.length;
  if (b.length === 0) return a.length;
  let prevRow = [];
  for (let i = 0; i <= b.length; i++) prevRow[i] = i;
  for (let i = 1; i <= a.length; i++) {
    const currRow = [i];
    for (let j = 1; j <= b.length; j++) {
      if (a.charAt(i - 1) === b.charAt(j - 1)) {
        currRow[j] = prevRow[j - 1];
      } else {
        currRow[j] = Math.min(
          prevRow[j - 1] + 1,
          currRow[j - 1] + 1,
          prevRow[j] + 1
        );
      }
    }
    prevRow = currRow;
  }
  return prevRow[b.length];
};

const isMatch = (part, str) => {
  if (str.includes(part)) return true;
  const words = str.split(/\s+/);
  for (const word of words) {
    const maxDist = part.length <= 4 ? 1 : 2;
    if (levenshtein(part, word) <= maxDist) return true;
    if (word.length >= part.length) {
      if (levenshtein(part, word.substring(0, part.length)) <= 1) return true;
    }
  }
  return false;
};

const formatString = (str) => {
  if (!str || str.trim() === "") return "—";
  const s = str.trim();
  return s.charAt(0).toUpperCase() + s.slice(1).toLowerCase();
};

const parseNumeric = (val) => {
  if (val === null || val === undefined || val === "" || val === "—") return 0;
  if (typeof val === "number") return Number.isFinite(val) ? val : 0;
  const str = val.toString().trim();
  // Remove tudo que não for dígito, ponto ou vírgula
  let cleaned = str.replace(/[^0-9.,]/g, "");
  if (!cleaned) return 0;
  // Formato brasileiro: 250.000,00 -> 250000.00
  if (cleaned.includes(",")) {
    cleaned = cleaned.replace(/\./g, "").replace(",", ".");
  } else if ((cleaned.match(/\./g) || []).length > 1) {
    cleaned = cleaned.replace(/\./g, "");
  } else if (cleaned.includes(".")) {
    const parts = cleaned.split(".");
    if (parts[1] && parts[1].length === 3) {
      cleaned = cleaned.replace(/\./g, "");
    }
  }
  return parseFloat(cleaned) || 0;
};

const formatBRL = (num) =>
  new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
    maximumFractionDigits: 0,
  }).format(num);

function renderSkeletons(count = 6) {
  const grid = document.getElementById("terrenos-grid");
  const emptyState = document.getElementById("empty-state");
  const pagination = document.getElementById("pagination");
  if (!grid) return;

  if (emptyState) emptyState.hidden = true;
  if (pagination) pagination.innerHTML = "";
  grid.innerHTML = "";

  for (let i = 0; i < count; i++) {
    const skel = document.createElement("div");
    skel.className = "skeleton-card";
    skel.setAttribute("aria-hidden", "true");
    skel.innerHTML = `
      <div class="skeleton-img skeleton-shimmer"></div>
      <div class="skeleton-body">
        <div class="skeleton-line full skeleton-shimmer"></div>
        <div class="skeleton-badges">
          <div class="skeleton-badge skeleton-shimmer"></div>
          <div class="skeleton-badge skeleton-shimmer"></div>
        </div>
        <div class="skeleton-dims">
          <div class="skeleton-dim skeleton-shimmer"></div>
          <div class="skeleton-dim skeleton-shimmer"></div>
          <div class="skeleton-dim skeleton-shimmer"></div>
        </div>
        <div class="skeleton-btn skeleton-shimmer"></div>
      </div>
    `;
    grid.appendChild(skel);
  }
}

function initGaleria(galeria) {
  const grid = document.getElementById("terrenos-grid");
  const emptyState = document.getElementById("empty-state");
  if (!grid) return;

  grid.innerHTML = "";

  if (galeria.length === 0) {
    if (emptyState) emptyState.hidden = false;
    return;
  }

  if (emptyState) emptyState.hidden = true;

  galeria.forEach((item) => {
    const itema = document.createElement("div");
    itema.classList.add("itema");
    itema.dataset.produtoId = item.id;

    itema.innerHTML = `
      <div class="card-image">
        <img src="${item.url}" alt="Terreno em ${item.cidade}" loading="lazy">
        <span class="price-badge">${item.preco}</span>
      </div>
      <div class="card-body">
        <div class="card-ticker-wrap">
          <div class="card-ticker">
            Tipo: ${item.tipo} &nbsp;|&nbsp; Local: ${item.local} &nbsp;|&nbsp; Preço: ${item.preco} &nbsp;|&nbsp; Área: ${item.area} &nbsp;|&nbsp; Largura: ${item.Largura} &nbsp;|&nbsp; Comprimento: ${item.Comprimento} &nbsp;|&nbsp; Topografia: ${item.topografia} &nbsp;|&nbsp; Vendedor: ${item.vendedor}
          </div>
        </div>
        <div class="localização">
          <span class="terrain-type">${item.tipo}</span>
          <div class="location">${item.cidade}</div>
          <div class="location">${item.local}</div>
        </div>
        <div class="dimensions-grid">
          <div class="dim-item">
            <div class="dim-label">Largura</div>
            <div class="dim-value">${item.Largura}<span class="dim-unit"> m</span></div>
          </div>
          <div class="dim-item">
            <div class="dim-label">Comprimento</div>
            <div class="dim-value">${item.Comprimento}<span class="dim-unit"> m</span></div>
          </div>
          <div class="dim-item">
            <div class="dim-label">Área</div>
            <div class="dim-value">${item.area}</div>
          </div>
        </div>
        <button type="button" class="btnConsulte">Consulte</button>
      </div>
    `;

    itema.addEventListener("click", function () {
      const id = this.dataset.produtoId;
      const url = new URL("../detalhes/detalhes.html", window.location.href);
      url.searchParams.set("id", id);
      window.location.href = url.toString();
    });

    grid.appendChild(itema);
  });
}

function renderPagination(totalItems, currentPage, onPageChange) {
  const pagination = document.getElementById("pagination");
  if (!pagination) return;
  pagination.innerHTML = "";

  const totalPages = Math.ceil(totalItems / ITEMS_PER_PAGE);
  if (totalPages <= 1) return;

  const createBtn = (label, page, disabled = false, active = false) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `page-btn${active ? " active" : ""}`;
    btn.textContent = label;
    btn.disabled = disabled;
    if (active) btn.setAttribute("aria-current", "page");
    if (!disabled && !active) {
      btn.addEventListener("click", () => onPageChange(page));
    }
    return btn;
  };

  pagination.appendChild(createBtn("Anterior", currentPage - 1, currentPage === 1));

  const pages = [];
  if (totalPages <= 7) {
    for (let i = 1; i <= totalPages; i++) pages.push(i);
  } else {
    pages.push(1);
    if (currentPage > 3) pages.push("...");
    const start = Math.max(2, currentPage - 1);
    const end = Math.min(totalPages - 1, currentPage + 1);
    for (let i = start; i <= end; i++) pages.push(i);
    if (currentPage < totalPages - 2) pages.push("...");
    pages.push(totalPages);
  }

  pages.forEach((p) => {
    if (p === "...") {
      const span = document.createElement("span");
      span.className = "page-ellipsis";
      span.textContent = "...";
      pagination.appendChild(span);
    } else {
      pagination.appendChild(createBtn(String(p), p, false, p === currentPage));
    }
  });

  pagination.appendChild(createBtn("Próxima", currentPage + 1, currentPage === totalPages));
}

function setupDualSlider({
  sliderMin,
  sliderMax,
  inputMin,
  inputMax,
  displayMin,
  displayMax,
  track,
  maxLimit,
  step,
  formatter,
  onChange,
}) {
  if (!sliderMin || !sliderMax) return;

  sliderMin.max = maxLimit;
  sliderMax.max = maxLimit;
  sliderMin.step = step;
  sliderMax.step = step;
  sliderMin.value = 0;
  sliderMax.value = maxLimit;

  const updateTrack = () => {
    const minVal = parseFloat(sliderMin.value);
    const maxVal = parseFloat(sliderMax.value);
    const leftPct = (minVal / maxLimit) * 100;
    const rightPct = (maxVal / maxLimit) * 100;
    if (track) {
      track.style.left = `${leftPct}%`;
      track.style.width = `${Math.max(0, rightPct - leftPct)}%`;
    }
    if (displayMin) displayMin.textContent = formatter(minVal, false);
    if (displayMax) {
      displayMax.textContent = maxVal >= maxLimit ? "Sem limite" : formatter(maxVal, true);
    }
  };

  sliderMin.addEventListener("input", () => {
    let minVal = parseFloat(sliderMin.value);
    const maxVal = parseFloat(sliderMax.value);
    if (minVal > maxVal) {
      minVal = maxVal;
      sliderMin.value = minVal;
    }
    if (inputMin) inputMin.value = minVal > 0 ? minVal : "";
    updateTrack();
    onChange();
  });

  sliderMax.addEventListener("input", () => {
    const minVal = parseFloat(sliderMin.value);
    let maxVal = parseFloat(sliderMax.value);
    if (maxVal < minVal) {
      maxVal = minVal;
      sliderMax.value = maxVal;
    }
    if (inputMax) inputMax.value = maxVal < maxLimit ? maxVal : "";
    updateTrack();
    onChange();
  });

  const syncFromInputs = () => {
    const rawMin = inputMin && inputMin.value !== "" ? parseFloat(inputMin.value) : 0;
    const rawMax = inputMax && inputMax.value !== "" ? parseFloat(inputMax.value) : maxLimit;
    const clampedMin = Math.max(0, Math.min(rawMin, maxLimit));
    const clampedMax = Math.max(clampedMin, Math.min(rawMax, maxLimit));
    sliderMin.value = clampedMin;
    sliderMax.value = clampedMax;
    updateTrack();
    onChange();
  };

  if (inputMin) inputMin.addEventListener("input", syncFromInputs);
  if (inputMax) inputMax.addEventListener("input", syncFromInputs);

  updateTrack();

  return {
    reset: () => {
      sliderMin.value = 0;
      sliderMax.value = maxLimit;
      if (inputMin) inputMin.value = "";
      if (inputMax) inputMax.value = "";
      updateTrack();
    },
    setRange: (minVal, maxVal) => {
      const cMin = minVal !== null && !Number.isNaN(minVal) ? Math.max(0, Math.min(minVal, maxLimit)) : 0;
      const cMax = maxVal !== null && !Number.isNaN(maxVal) ? Math.max(cMin, Math.min(maxVal, maxLimit)) : maxLimit;
      sliderMin.value = cMin;
      sliderMax.value = cMax;
      if (inputMin) inputMin.value = cMin > 0 ? cMin : "";
      if (inputMax) inputMax.value = cMax < maxLimit ? cMax : "";
      updateTrack();
    },
    getMaxLimit: () => maxLimit,
  };
}

document.addEventListener("DOMContentLoaded", () => {
  // Controle do Painel Superior de Filtros (fechado por padrão)
  const btnFiltro = document.getElementById("btn-filtro");
  const btnFecharFiltro = document.getElementById("btn-fechar-filtro");
  const filterSidebar = document.getElementById("filter-sidebar");

  const toggleSidebar = (open) => {
    if (!filterSidebar) return;
    const isOpen = typeof open === "boolean" ? open : !filterSidebar.classList.contains("active");
    filterSidebar.classList.toggle("active", isOpen);
    if (btnFiltro) {
      btnFiltro.classList.toggle("active", isOpen);
      btnFiltro.setAttribute("aria-expanded", String(isOpen));
    }
  };

  if (btnFiltro) btnFiltro.addEventListener("click", () => toggleSidebar());
  if (btnFecharFiltro) btnFecharFiltro.addEventListener("click", () => toggleSidebar(false));

  // Exibe skeleton cards imediatamente enquanto carrega a API
  renderSkeletons(6);

  const apiUrl =
    window.location.port === "5000"
      ? "/api/terrenos"
      : "http://localhost:5000/api/terrenos";

  fetch(apiUrl)
    .then((response) => response.json())
    .then((rawData) => {
      const data = Array.isArray(rawData) ? rawData : rawData.terrenos || [];

      const produtos = data.map((t) => {
        let p = t.preco || "—";
        const precoNum = parseNumeric(p);
        if (p !== "—" && !p.toString().includes("R$")) {
          p = `R$ ${p}`;
        }

        let foto = t.imagem || "/Gaion/imagens/placeholder.png";
        if (foto.startsWith("/") && window.location.port !== "5000") {
          foto = `http://localhost:5000${foto}`;
        }

        const areaNum = parseNumeric(t.area);
        const tipo = formatString(t.tipo);
        const cidade = formatString(t.cidade);
        const bairro = formatString(t.bairro);
        const topografia = formatString(t.topografia);
        const local = t.bairro || t.endereco || t.cidade || "—";

        const infraLista = (t.infraestrutura || "")
          .split(",")
          .map((item) => removeAcentos(item).trim().toLowerCase())
          .filter(Boolean);

        const rawSearchStr = removeAcentos(
          `${t.titulo || ""} ${tipo} ${local} ${cidade} ${bairro} ${topografia} ${t.infraestrutura || ""}`
        ).toLowerCase();

        return {
          id: t.id,
          url: foto,
          area: t.area ? `${t.area} m²` : "—",
          local,
          preco: p,
          Largura: t.largura || t.frente || "—",
          Comprimento: t.comprimento || t.fundo || "—",
          tipo,
          cidade,
          bairro: bairro || "—",
          topografia: topografia || "—",
          infraLista,
          _searchStr: rawSearchStr,
          _precoNum: precoNum,
          _areaNum: areaNum,
          vendedor: t.vendedor || "—",
        };
      });

      const resultsCount = document.getElementById("results-count");
      if (produtos.length === 0) {
        if (resultsCount) resultsCount.textContent = "0 terrenos encontrados";
        initGaleria([]);
        return;
      }

      const maxPrecoData = Math.max(...produtos.map((p) => p._precoNum), 0);
      const maxAreaData = Math.max(...produtos.map((p) => p._areaNum), 0);

      const priceMaxLimit = Math.max(500000, Math.ceil(maxPrecoData / 50000) * 50000 || 2000000);
      const areaMaxLimit = Math.max(1000, Math.ceil(maxAreaData / 100) * 100 || 10000);

      let currentPage = 1;
      const params = new URLSearchParams(window.location.search);
      const initialPage = parseInt(params.get("page"), 10);
      if (!Number.isNaN(initialPage) && initialPage > 0) {
        currentPage = initialPage;
      }

      const searchInput = document.getElementById("pequisa");
      if (params.get("busca") && searchInput) {
        searchInput.value = params.get("busca");
      }

      const sortSelect = document.getElementById("ordenar-por");

      // Monta grupos dinâmicos de filtros (Tipo, Cidade, Bairro, Topografia)
      const dynamicFiltersContainer = document.getElementById("dynamic-filters");
      if (dynamicFiltersContainer) {
        dynamicFiltersContainer.innerHTML = "";

        const createFilterGroup = (title, key) => {
          const values = [...new Set(produtos.map((p) => p[key]).filter((v) => v !== "—"))].sort();
          if (values.length === 0) return;

          const group = document.createElement("div");
          group.className = "filter-group";
          group.innerHTML = `<h4 class="filter-title">${title}</h4>`;

          values.forEach((val) => {
            const label = document.createElement("label");
            label.className = "filter-item";
            label.innerHTML = `
              <input type="checkbox" value="${val}" data-key="${key}" class="filter-checkbox">
              <span>${val}</span>
            `;
            group.appendChild(label);
          });
          dynamicFiltersContainer.appendChild(group);
        };

        createFilterGroup("Tipo", "tipo");
        createFilterGroup("Cidade", "cidade");
        createFilterGroup("Bairro", "bairro");
        createFilterGroup("Topografia", "topografia");
      }

      // Pré-seleciona checkboxes via URL params se existirem (?tipo=..., ?cidade=..., ?topografia=...)
      ["tipo", "cidade", "topografia"].forEach((key) => {
        const paramVal = params.get(key);
        if (paramVal) {
          const normParam = removeAcentos(paramVal).toLowerCase();
          document.querySelectorAll(`.filter-checkbox[data-key="${key}"]`).forEach((cb) => {
            if (removeAcentos(cb.value).toLowerCase() === normParam) {
              cb.checked = true;
            }
          });
        }
      });

      const resetPageAndApply = () => {
        currentPage = 1;
        applyFilters();
      };

      const priceSlider = setupDualSlider({
        sliderMin: document.getElementById("preco-slider-min"),
        sliderMax: document.getElementById("preco-slider-max"),
        inputMin: document.getElementById("preco-min"),
        inputMax: document.getElementById("preco-max"),
        displayMin: document.getElementById("preco-display-min"),
        displayMax: document.getElementById("preco-display-max"),
        track: document.getElementById("preco-track"),
        maxLimit: priceMaxLimit,
        step: Math.max(5000, Math.round(priceMaxLimit / 100)),
        formatter: (v) => formatBRL(v),
        onChange: resetPageAndApply,
      });

      const areaSlider = setupDualSlider({
        sliderMin: document.getElementById("area-slider-min"),
        sliderMax: document.getElementById("area-slider-max"),
        inputMin: document.getElementById("area-min"),
        inputMax: document.getElementById("area-max"),
        displayMin: document.getElementById("area-display-min"),
        displayMax: document.getElementById("area-display-max"),
        track: document.getElementById("area-track"),
        maxLimit: areaMaxLimit,
        step: Math.max(10, Math.round(areaMaxLimit / 100)),
        formatter: (v) => `${v} m²`,
        onChange: resetPageAndApply,
      });

      // Aplica min_preco, max_preco, area_min, area_max da URL se informados
      if (priceSlider && (params.get("min_preco") || params.get("max_preco"))) {
        priceSlider.setRange(
          params.get("min_preco") ? parseFloat(params.get("min_preco")) : null,
          params.get("max_preco") ? parseFloat(params.get("max_preco")) : null
        );
      }
      if (areaSlider && (params.get("area_min") || params.get("area_max"))) {
        areaSlider.setRange(
          params.get("area_min") ? parseFloat(params.get("area_min")) : null,
          params.get("area_max") ? parseFloat(params.get("area_max")) : null
        );
      }

      const renderActiveChips = (minP, maxP, minA, maxA, term, activeFilters, infraSelected) => {
        const chipsContainer = document.getElementById("active-filters-chips");
        if (!chipsContainer) return;
        chipsContainer.innerHTML = "";

        const addChip = (label, onRemove) => {
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = "filter-chip";
          btn.innerHTML = `${label} <span class="chip-close">&times;</span>`;
          btn.addEventListener("click", onRemove);
          chipsContainer.appendChild(btn);
        };

        if (term) {
          addChip(`Busca: "${searchInput.value.trim()}"`, () => {
            searchInput.value = "";
            resetPageAndApply();
          });
        }

        if (minP > 0 || maxP < Infinity) {
          const minTxt = minP > 0 ? formatBRL(minP) : "R$ 0";
          const maxTxt = maxP < Infinity ? formatBRL(maxP) : "Sem limite";
          addChip(`Preço: ${minTxt} – ${maxTxt}`, () => {
            if (priceSlider) priceSlider.reset();
            resetPageAndApply();
          });
        }

        if (minA > 0 || maxA < Infinity) {
          const minTxt = minA > 0 ? `${minA} m²` : "0 m²";
          const maxTxt = maxA < Infinity ? `${maxA} m²` : "Sem limite";
          addChip(`Área: ${minTxt} – ${maxTxt}`, () => {
            if (areaSlider) areaSlider.reset();
            resetPageAndApply();
          });
        }

        infraSelected.forEach((val) => {
          addChip(val, () => {
            const cb = document.querySelector(`.filter-checkbox[data-key="infraestrutura"][value="${val}"]`);
            if (cb) cb.checked = false;
            resetPageAndApply();
          });
        });

        Object.keys(activeFilters).forEach((key) => {
          activeFilters[key].forEach((val) => {
            addChip(val, () => {
              const cb = document.querySelector(`.filter-checkbox[data-key="${key}"][value="${val}"]`);
              if (cb) cb.checked = false;
              resetPageAndApply();
            });
          });
        });
      };

      const applyFilters = () => {
        const term = searchInput ? removeAcentos(searchInput.value).trim().toLowerCase() : "";
        const termParts = term ? term.split(/\s+/).filter(Boolean) : [];

        const precoMinInput = document.getElementById("preco-min");
        const precoMaxInput = document.getElementById("preco-max");
        const minP = precoMinInput && precoMinInput.value !== "" ? parseFloat(precoMinInput.value) : 0;
        const maxP = precoMaxInput && precoMaxInput.value !== "" ? parseFloat(precoMaxInput.value) : Infinity;

        const areaMinInput = document.getElementById("area-min");
        const areaMaxInput = document.getElementById("area-max");
        const minA = areaMinInput && areaMinInput.value !== "" ? parseFloat(areaMinInput.value) : 0;
        const maxA = areaMaxInput && areaMaxInput.value !== "" ? parseFloat(areaMaxInput.value) : Infinity;

        const activeFilters = {};
        const infraSelected = [];

        document.querySelectorAll(".filter-checkbox:checked").forEach((c) => {
          const key = c.dataset.key;
          if (key === "infraestrutura") {
            infraSelected.push(c.value);
          } else {
            if (!activeFilters[key]) activeFilters[key] = [];
            activeFilters[key].push(c.value);
          }
        });

        let filtered = produtos.filter((p) => {
          if (termParts.length > 0 && !termParts.every((part) => isMatch(part, p._searchStr))) {
            return false;
          }
          if ((minP > 0 || maxP < Infinity) && (p._precoNum < minP || p._precoNum > maxP)) {
            return false;
          }
          if ((minA > 0 || maxA < Infinity) && (p._areaNum < minA || p._areaNum > maxA)) {
            return false;
          }
          if (infraSelected.length > 0) {
            const hasAllInfra = infraSelected.every((req) => {
              const normReq = removeAcentos(req).toLowerCase();
              return p.infraLista.some((item) => item.includes(normReq) || normReq.includes(item));
            });
            if (!hasAllInfra) return false;
          }
          const matchesDynamic = Object.keys(activeFilters).every((key) =>
            activeFilters[key].includes(p[key])
          );
          return matchesDynamic;
        });

        // Ordenação
        const sortBy = sortSelect ? sortSelect.value : "recentes";
        if (sortBy === "menor-preco") {
          filtered = [...filtered].sort((a, b) => a._precoNum - b._precoNum);
        } else if (sortBy === "maior-preco") {
          filtered = [...filtered].sort((a, b) => b._precoNum - a._precoNum);
        } else if (sortBy === "maior-area") {
          filtered = [...filtered].sort((a, b) => b._areaNum - a._areaNum);
        } else if (sortBy === "menor-area") {
          filtered = [...filtered].sort((a, b) => a._areaNum - b._areaNum);
        }

        const totalPages = Math.max(1, Math.ceil(filtered.length / ITEMS_PER_PAGE));
        if (currentPage > totalPages) currentPage = totalPages;

        const startIdx = (currentPage - 1) * ITEMS_PER_PAGE;
        const pageItems = filtered.slice(startIdx, startIdx + ITEMS_PER_PAGE);

        if (resultsCount) {
          resultsCount.textContent =
            filtered.length === 1
              ? "1 terreno encontrado"
              : `${filtered.length} terrenos encontrados`;
        }

        renderActiveChips(minP, maxP, minA, maxA, term, activeFilters, infraSelected);
        initGaleria(pageItems);

        renderPagination(filtered.length, currentPage, (newPage) => {
          currentPage = newPage;
          applyFilters();
          window.scrollTo({ top: 0, behavior: "smooth" });
        });
      };

      // Listeners de checkboxes, ordenação, busca e reset
      document.querySelectorAll(".filter-checkbox").forEach((cb) => {
        cb.addEventListener("change", resetPageAndApply);
      });

      if (sortSelect) {
        sortSelect.addEventListener("change", resetPageAndApply);
      }

      if (searchInput) {
        searchInput.addEventListener("input", resetPageAndApply);
        const form = searchInput.closest("form");
        if (form) {
          form.addEventListener("submit", (e) => {
            e.preventDefault();
            resetPageAndApply();
          });
        }
      }

      const limparTudo = () => {
        if (searchInput) searchInput.value = "";
        if (sortSelect) sortSelect.value = "recentes";
        if (priceSlider) priceSlider.reset();
        if (areaSlider) areaSlider.reset();
        document.querySelectorAll(".filter-checkbox").forEach((cb) => {
          cb.checked = false;
        });
        resetPageAndApply();
      };

      const btnLimpar = document.getElementById("btn-limpar-filtros");
      const btnResetEmpty = document.getElementById("btn-reset-empty");
      if (btnLimpar) btnLimpar.addEventListener("click", limparTudo);
      if (btnResetEmpty) btnResetEmpty.addEventListener("click", limparTudo);

      applyFilters();
    })
    .catch((err) => {
      console.error("Erro ao carregar terrenos:", err);
      const resultsCount = document.getElementById("results-count");
      if (resultsCount) resultsCount.textContent = "Erro ao carregar terrenos.";
      initGaleria([]);
    });
});
