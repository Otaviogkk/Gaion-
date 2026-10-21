function initGaleria(Galeria) {
    const tota = document.querySelector(".total");
    if (!tota) return;
    tota.innerHTML = '';

    Galeria.forEach(item => {
        const itema = document.createElement("div");
        itema.classList.add("itema");
        itema.dataset.produtoId = item.id;

    itema.innerHTML = `
        <div class="card-image">
            <img src="${item.url}" alt="Terreno" loading="lazy">
            <span class="price-badge">${item.preco}</span>
        </div>
        <div class="card-body">
            <div class="card-ticker-wrap">
                <div class="card-ticker">
                    Tipo: ${item.tipo} &nbsp;|&nbsp; Local: ${item.local} &nbsp;|&nbsp; Preço: ${item.preco} &nbsp;|&nbsp; Área: ${item.area} &nbsp;|&nbsp; Largura: ${item.Largura} &nbsp;|&nbsp; Comprimento ${item.Comprimento} &nbsp;|&nbsp; Topografia: ${item.topografia} &nbsp;|&nbsp; Vendedor: ${item.vendedor}
                </div>
            </div>
            <div class="localização">  
              <span class="terrain-type">${item.tipo}</span>
              <div class="location"> ${item.cidade}</div>
              <div class="location"> ${item.local}</div>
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
            <button class="btnConsulte">Consulte</button>
        </div>
    `;
        itema.addEventListener("click", function () {
            const id = this.dataset.produtoId;
            const url = new URL(`../compra/compra.html`, window.location.href);
            url.searchParams.set("id", id);
            window.location.href = url.toString();
        });

        tota.appendChild(itema);
    });
}
document.addEventListener("DOMContentLoaded", () => {


    fetch('http://127.0.0.1:5000/api/terrenos')
        .then(response => response.json())
        .then(data => {
            const removeAcentos = (str) => {
                return str ? str.normalize('NFD').replace(/[\u0300-\u036f]/g, "") : "";
            };

            const levenshtein = (a, b) => {
                if (a.length === 0) return b.length;
                if (b.length === 0) return a.length;
                let prevRow = [];
                for (let i = 0; i <= b.length; i++) prevRow[i] = i;
                for (let i = 1; i <= a.length; i++) {
                    let currRow = [i];
                    for (let j = 1; j <= b.length; j++) {
                        if (a.charAt(i - 1) === b.charAt(j - 1)) {
                            currRow[j] = prevRow[j - 1];
                        } else {
                            currRow[j] = Math.min(prevRow[j - 1] + 1, currRow[j - 1] + 1, prevRow[j] + 1);
                        }
                    }
                    prevRow = currRow;
                }
                return prevRow[b.length];
            };

            const isMatch = (part, str) => {
                if (str.includes(part)) return true;
                const words = str.split(/\s+/);
                for (let word of words) {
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

            const produtos = data.map(t => {
                let p = t.preco || "—";
                let precoNum = 0;
                if (p !== "—") {
                    let pStr = p.toString();
                    let nums = pStr.replace(/[^0-9,.]/g, '');
                    nums = nums.replace(/\./g, '').replace(',', '.');
                    precoNum = parseFloat(nums) || 0;

                    if (!pStr.includes("R$")) {
                        p = `R$ ${p}`;
                    }
                }

                const tipo = formatString(t.tipo);
                const cidade = formatString(t.cidade);
                const bairro = formatString(t.bairro);
                const topografia = formatString(t.topografia);
                const local = t.bairro || t.endereco || "—";

                const rawSearchStr = removeAcentos(`${tipo} ${local} ${cidade} ${bairro} ${topografia}`).toLowerCase();

                return {
                    id: t.id,
                    url: t.imagem,
                    link: "compra/compra.html",
                    area: t.area ? `${t.area} m²` : "—",
                    local: local,
                    preco: p,
                    Largura: t.largura || "—",
                    Comprimento: t.comprimento || "—",
                    tipo: tipo,
                    cidade: cidade,
                    bairro: bairro || "—",
                    topografia: topografia || "—",
                    _searchStr: rawSearchStr || "—",
                    _precoNum: precoNum || "—",
                    vendedor: t.vendedor || "—"
                };
            });

            if (produtos.length === 0) return;

            const searchInput = document.getElementById("pequisa");
            const params = new URLSearchParams(window.location.search);
            const pesquisa = params.get("busca");
            if (pesquisa && searchInput) {
                searchInput.value = pesquisa;
            }

            const applyFilters = () => {
                let term = searchInput ? removeAcentos(searchInput.value).toLowerCase() : "";
                const termParts = term ? term.split(/\s+/).filter(t => t.length > 0) : [];

                const precoMinInput = document.getElementById('preco-min');
                const precoMaxInput = document.getElementById('preco-max');
                const minP = precoMinInput && precoMinInput.value !== "" ? parseFloat(precoMinInput.value) : 0;
                const maxP = precoMaxInput && precoMaxInput.value !== "" ? parseFloat(precoMaxInput.value) : Infinity;

                const activeFilters = {};
                const checkboxes = document.querySelectorAll('.filter-checkbox');
                checkboxes.forEach(c => {
                    if (c.checked) {
                        if (!activeFilters[c.dataset.key]) activeFilters[c.dataset.key] = [];
                        activeFilters[c.dataset.key].push(c.value);
                    }
                });

                const filtered = produtos.filter(p => {
                    let matchesSearch = true;
                    if (termParts.length > 0) {
                        matchesSearch = termParts.every(part => isMatch(part, p._searchStr));
                    }

                    let matchesPrice = true;
                    if (minP > 0 || maxP < Infinity) {
                        matchesPrice = p._precoNum >= minP && p._precoNum <= maxP;
                    }

                    let matchesCheckboxes = true;
                    if (Object.keys(activeFilters).length > 0) {
                        matchesCheckboxes = Object.keys(activeFilters).every(key => {
                            return activeFilters[key].includes(p[key]);
                        });
                    }

                    return matchesSearch && matchesCheckboxes && matchesPrice;
                });

                initGaleria(filtered);
            };

            const filterContainer = document.querySelector("#menu-filtro .min-aside-cont");

            if (filterContainer) {
                filterContainer.innerHTML = '';

                const priceGroup = document.createElement('div');
                priceGroup.className = 'filter-group';
                priceGroup.innerHTML = `
            <h4 class="filter-title">Preço (R$)</h4>
            <div style="display: flex; gap: 5px; margin-bottom: 10px;">
                <input type="number" id="preco-min" placeholder="Mínimo" style="width: 100%; padding: 5px; border-radius: 4px; border: 1px solid #ccc; font-size: 14px;">
                <input type="number" id="preco-max" placeholder="Máximo" style="width: 100%; padding: 5px; border-radius: 4px; border: 1px solid #ccc; font-size: 14px;">
            </div>
            <button id="btn-aplicar-preco" style="width: 100%; padding: 6px; border: none; background: #A0776F; color: white; border-radius: 4px; cursor: pointer; font-weight: bold;">Aplicar</button>
        `;
                filterContainer.appendChild(priceGroup);

                const btnPreco = priceGroup.querySelector('#btn-aplicar-preco');
                btnPreco.addEventListener('click', applyFilters);

                const createFilterGroup = (title, key) => {
                    const values = [...new Set(produtos.map(p => p[key]).filter(v => v !== "—"))];
                    if (values.length === 0) return;

                    const group = document.createElement('div');
                    group.className = 'filter-group';
                    group.innerHTML = `<h4 class="filter-title">${title}</h4>`;

                    values.forEach(val => {
                        const label = document.createElement('label');
                        label.className = 'filter-item';
                        label.innerHTML = `
                    <input type="checkbox" value="${val}" data-key="${key}" class="filter-checkbox">
                    <span>${val}</span>
                `;
                        label.addEventListener("click", (e) => e.stopPropagation());
                        group.appendChild(label);
                    });
                    filterContainer.appendChild(group);
                };

                createFilterGroup("Tipo", "tipo");
                createFilterGroup("Cidade", "cidade");
                createFilterGroup("Bairro", "bairro");
                createFilterGroup("Topografia", "topografia");

                const checkboxes = filterContainer.querySelectorAll('.filter-checkbox');
                checkboxes.forEach(cb => {
                    cb.addEventListener('change', applyFilters);
                });
            }

            if (searchInput) {
                const form = searchInput.closest('form');
                if (form) {
                    form.addEventListener('submit', (e) => {
                        e.preventDefault();
                        applyFilters();
                    });

                    const icone = form.querySelector('.incone');
                    if (icone) {
                        icone.addEventListener('click', applyFilters);
                        icone.style.cursor = 'pointer';
                    }
                }
            }

            applyFilters();
        })
        .catch(err => console.error("Erro ao carregar terrenos:", err));
});

document.addEventListener("DOMContentLoaded", () => {
    const btnFiltro = document.getElementById("btn-filtro");
    const menuFiltro = document.getElementById("menu-filtro");

    if (btnFiltro && menuFiltro) {
        btnFiltro.addEventListener("click", (e) => {
            e.stopPropagation();
            menuFiltro.classList.toggle("active");
        });

        document.addEventListener("click", (e) => {
            if (!btnFiltro.contains(e.target) && !menuFiltro.contains(e.target)) {
                menuFiltro.classList.remove("active");
            }
        });
    }
});
