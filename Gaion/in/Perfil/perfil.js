/**
 * Gaión - Página de Perfil do Usuário (perfil.js)
 * Gerencia a visualização e edição de dados de contato, foto de perfil e integração com a API.
 */

document.addEventListener("DOMContentLoaded", () => {
  const API_URL = window.location.port === "5000" ? "" : "http://localhost:5000";

  // 1. Obter usuário autenticado
  let usuarioLogadoStr = localStorage.getItem("usuarioLogado");
  let usuarioLogado = null;

  if (usuarioLogadoStr) {
    try {
      usuarioLogado = JSON.parse(usuarioLogadoStr);
    } catch (e) {
      console.error("Erro ao ler dados do usuário do localStorage:", e);
    }
  }

  // Se não houver usuário logado, redirecionar para a página de login
  if (!usuarioLogado || !usuarioLogado.id) {
    localStorage.removeItem("usuarioLogado");
    window.location.href = "../../Conta/login/login.html";
    return;
  }

  async function requisicaoApi(endpoint, options = {}) {
    if (typeof window.authFetch === "function") {
      return window.authFetch(endpoint, options);
    }
    const token = localStorage.getItem("gaion_token");
    const headers = options.headers ? { ...options.headers } : {};
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }
    return fetch(`${API_URL}${endpoint}`, { ...options, headers });
  }

  // Estado temporário de edição de foto
  let arquivoFotoSelecionado = null;
  let flagRemoverFoto = false;

  // Elementos do DOM - Exibição
  const elAvatarImg = document.getElementById("perfil-avatar-img");
  const elAvatarFallback = document.getElementById("perfil-avatar-fallback");
  const elNomeTopo = document.getElementById("perfil-nome-topo");
  const elBadge = document.getElementById("perfil-badge");
  const elEmailTopo = document.getElementById("perfil-email");
  const elNomeDetalhe = document.getElementById("perfil-nome-detalhe");
  const elEmailDetalhe = document.getElementById("perfil-email-detalhe");
  const elTelefoneDetalhe = document.getElementById("perfil-telefone-detalhe");
  const elNascimentoDetalhe = document.getElementById("perfil-nascimento-detalhe");
  const elEnderecoDetalhe = document.getElementById("perfil-endereco-detalhe");
  const elCidadeDetalhe = document.getElementById("perfil-cidade-detalhe");
  const elDocumentoDetalhe = document.getElementById("perfil-documento-detalhe");
  const elTipoDetalhe = document.getElementById("perfil-tipo-detalhe");
  const elCardAnunciados = document.getElementById("terrenos-anunciados");
  const elSpanAnunciados = document.getElementById("anunciados");
  const elSpanSalvos = document.getElementById("salvos");

  // Elementos do Modal de Edição
  const modalEditar = document.getElementById("modal-editar-perfil");
  const btnAbrirModal = document.getElementById("btn-abrir-modal-editar");
  const btnAvatarQuick = document.getElementById("btn-avatar-quick-edit");
  const btnFecharModalX = document.getElementById("btn-fechar-modal-x");
  const btnCancelarModal = document.getElementById("btn-cancelar-modal");
  const modalBackdrop = document.getElementById("modal-backdrop-editar");
  const formEditar = document.getElementById("form-editar-perfil");
  const btnSalvar = document.getElementById("btn-salvar-perfil");

  // Inputs do Modal
  const inputNome = document.getElementById("edit-nome");
  const inputEmail = document.getElementById("edit-email");
  const inputTelefone = document.getElementById("edit-telefone");
  const inputNascimento = document.getElementById("edit-nascimento");
  const inputDocumento = document.getElementById("edit-documento");
  const inputEndereco = document.getElementById("edit-endereco");
  const inputCidade = document.getElementById("edit-cidade");
  const inputEstado = document.getElementById("edit-estado");

  // Foto no Modal
  const previewModalImg = document.getElementById("preview-foto-modal");
  const previewModalFallback = document.getElementById("preview-foto-fallback");
  const inputFotoArquivo = document.getElementById("input-foto-arquivo");
  const btnAcionarUpload = document.getElementById("btn-acionar-upload-foto");
  const btnRemoverFoto = document.getElementById("btn-remover-foto-atual");

  // ==========================================================================
  // FUNÇÕES DE FORMATAÇÃO E MÁSCARAS
  // ==========================================================================

  function aplicarMascaraTelefone(valor) {
    if (!valor) return "";
    const nums = valor.replace(/\D/g, "");
    if (nums.length <= 10) {
      return nums.replace(/(\d{2})(\d{4})(\d{0,4})/, "($1) $2-$3").replace(/-$/, "");
    }
    return nums.replace(/(\d{2})(\d{5})(\d{0,4})/, "($1) $2-$3").replace(/-$/, "");
  }

  function aplicarMascaraDocumento(doc) {
    if (!doc) return "Não informado";
    const nums = doc.replace(/\D/g, "");
    if (nums.length === 11) {
      return nums.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, "$1.$2.$3-$4");
    }
    if (nums.length === 14) {
      return nums.replace(/(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})/, "$1.$2.$3/$4-$5");
    }
    return doc;
  }

  function formatarDataParaInput(dataStr) {
    if (!dataStr || dataStr === "Não informada") return "";
    if (dataStr.includes("/")) {
      const p = dataStr.split("/");
      if (p.length === 3) {
        return `${p[2]}-${p[1].padStart(2, '0')}-${p[0].padStart(2, '0')}`;
      }
    }
    return /^\d{4}-\d{2}-\d{2}$/.test(dataStr) ? dataStr : "";
  }

  function formatarDataParaExibicao(dataStr) {
    if (!dataStr) return "Não informada";
    if (dataStr.includes("-")) {
      const p = dataStr.split("-");
      if (p.length === 3) {
        return `${p[2].padStart(2, '0')}/${p[1].padStart(2, '0')}/${p[0]}`;
      }
    }
    return dataStr;
  }

  // ==========================================================================
  // RENDERIZAÇÃO DOS DADOS DO PERFIL
  // ==========================================================================

  function renderizarFoto(fotoUrl, imgEl, fallbackEl) {
    if (fotoUrl && fotoUrl.trim() !== "") {
      let urlCompleta = fotoUrl;
      if (!fotoUrl.startsWith("http") && !fotoUrl.startsWith("data:") && !fotoUrl.startsWith("/")) {
        urlCompleta = `${API_URL || ""}/Gaion/imagens/uploads/${fotoUrl}`;
      } else if (fotoUrl.startsWith("/Gaion")) {
        urlCompleta = API_URL ? `${API_URL}${fotoUrl}` : fotoUrl;
      }

      imgEl.src = urlCompleta;
      imgEl.classList.remove("d-none");
      fallbackEl.classList.add("d-none");

      imgEl.onerror = () => {
        imgEl.classList.add("d-none");
        fallbackEl.classList.remove("d-none");
      };
    } else {
      imgEl.onerror = null;
      imgEl.removeAttribute("src");
      imgEl.classList.add("d-none");
      fallbackEl.classList.remove("d-none");
    }
  }

  function renderizarDadosPerfil(user) {
    if (!user) return;

    // Cabeçalho
    if (elNomeTopo) elNomeTopo.textContent = user.nome || "Usuário Gaion";
    if (elEmailTopo) elEmailTopo.textContent = user.email || "";

    // Badge
    if (elBadge) {
      if (user.is_vendedor) {
        elBadge.textContent = user.id_empresa ? "Loteadora / Vendedor" : "Vendedor";
        elBadge.className = "badge badge-primary";
      } else {
        elBadge.textContent = "Comprador / Investidor";
        elBadge.className = "badge badge-success";
      }
    }

    // Avatar
    renderizarFoto(user.foto, elAvatarImg, elAvatarFallback);

    // Seção de Detalhes
    if (elNomeDetalhe) elNomeDetalhe.textContent = user.nome || "Não informado";
    if (elEmailDetalhe) elEmailDetalhe.textContent = user.email || "Não informado";
    if (elTelefoneDetalhe) {
      elTelefoneDetalhe.textContent = user.telefone ? aplicarMascaraTelefone(user.telefone) : "Não informado";
    }
    if (elNascimentoDetalhe) {
      elNascimentoDetalhe.textContent = formatarDataParaExibicao(user.nascimento);
    }
    if (elEnderecoDetalhe) {
      elEnderecoDetalhe.textContent = user.endereco || "Não informado";
    }
    if (elCidadeDetalhe) {
      if (user.cidade && user.estado) {
        elCidadeDetalhe.textContent = `${user.cidade} - ${user.estado}`;
      } else if (user.cidade) {
        elCidadeDetalhe.textContent = user.cidade;
      } else {
        elCidadeDetalhe.textContent = "Não informado";
      }
    }
    if (elDocumentoDetalhe) {
      const doc = user.cpf || user.id_empresa || "";
      elDocumentoDetalhe.textContent = doc ? aplicarMascaraDocumento(doc) : "Não informado";
    }
    if (elTipoDetalhe) {
      elTipoDetalhe.textContent = user.is_vendedor ? "Vendedor / Proprietário" : "Comprador / Usuário";
    }

    // Terrenos Salvos / Favoritos (busca do localStorage)
    const salvosLocais = localStorage.getItem("gaion_favoritos");
    if (elSpanSalvos) {
      try {
        const listaSalvos = salvosLocais ? JSON.parse(salvosLocais) : [];
        elSpanSalvos.textContent = Array.isArray(listaSalvos) ? listaSalvos.length : "0";
      } catch {
        elSpanSalvos.textContent = "0";
      }
    }

    // Terrenos Anunciados (se for vendedor)
    if (user.is_vendedor && elCardAnunciados) {
      elCardAnunciados.style.display = "flex";
      buscarContagemTerrenos(user.id);
    } else if (elCardAnunciados) {
      elCardAnunciados.style.display = "none";
    }
  }

  // ==========================================================================
  // INTEGRAÇÃO COM BACKEND (CONTAGEM DE TERRENOS & DADOS REAIS)
  // ==========================================================================

  function buscarContagemTerrenos(idUsuario) {
    if (!idUsuario) return;

    requisicaoApi(`/api/usuario/${idUsuario}/terrenos/count`, {
      method: "GET"
    })
      .then(res => (res && res.ok ? res.json() : null))
      .then(data => {
        if (data && data.count !== undefined && elSpanAnunciados) {
          elSpanAnunciados.textContent = data.count;
        }
      })
      .catch(err => {
        console.warn("Backend local não disponível para contagem de terrenos:", err);
      });
  }

  // Sincronizar dados atualizados do backend ao abrir a página
  function sincronizarComBackend(idUsuario) {
    const token = localStorage.getItem("gaion_token");
    const endpoint = token ? "/api/usuario/me" : (idUsuario ? `/api/usuario/${idUsuario}` : null);
    if (!endpoint) return;

    requisicaoApi(endpoint, {
      method: "GET"
    })
      .then(res => (res && res.ok ? res.json() : null))
      .then(dadosAtualizados => {
        if (dadosAtualizados && dadosAtualizados.id) {
          usuarioLogado = { ...usuarioLogado, ...dadosAtualizados };
          localStorage.setItem("usuarioLogado", JSON.stringify(usuarioLogado));
          renderizarDadosPerfil(usuarioLogado);
          carregarContagemTerrenos(usuarioLogado.id);
        }
      })
      .catch(err => {
        console.warn("Não foi possível sincronizar com o backend:", err);
      });
  }

  // ==========================================================================
  // CONTROLE DO MODAL DE EDIÇÃO
  // ==========================================================================

  function abrirModalEditar() {
    if (!modalEditar) return;

    // Reset de estado temporário da foto e validação
    arquivoFotoSelecionado = null;
    flagRemoverFoto = false;
    if (inputNome) inputNome.classList.remove("is-invalid");

    // Preencher campos com os dados atuais
    inputNome.value = usuarioLogado.nome || "";
    inputEmail.value = usuarioLogado.email || "";
    inputTelefone.value = usuarioLogado.telefone ? aplicarMascaraTelefone(usuarioLogado.telefone) : "";
    inputNascimento.value = formatarDataParaInput(usuarioLogado.nascimento);
    inputDocumento.value = usuarioLogado.cpf || usuarioLogado.id_empresa || "";
    inputEndereco.value = usuarioLogado.endereco || "";
    inputCidade.value = usuarioLogado.cidade || "";
    inputEstado.value = usuarioLogado.estado || "";

    // Preview inicial do avatar no modal
    renderizarFoto(usuarioLogado.foto, previewModalImg, previewModalFallback);

    // Exibir modal
    modalEditar.classList.add("is-active");
    modalEditar.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    inputNome.focus();
  }

  function fecharModalEditar() {
    if (!modalEditar) return;
    modalEditar.classList.remove("is-active");
    modalEditar.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";

    // Limpar arquivo temporário e validação
    if (inputFotoArquivo) inputFotoArquivo.value = "";
    if (inputNome) inputNome.classList.remove("is-invalid");
    arquivoFotoSelecionado = null;
    flagRemoverFoto = false;
  }

  // ==========================================================================
  // GESTÃO DE UPLOAD E PRÉVIA DE FOTO DE PERFIL
  // ==========================================================================

  if (btnAcionarUpload && inputFotoArquivo) {
    btnAcionarUpload.addEventListener("click", () => {
      inputFotoArquivo.click();
    });
  }

  if (inputFotoArquivo) {
    inputFotoArquivo.addEventListener("change", (e) => {
      const arquivo = e.target.files[0];
      if (!arquivo) return;

      // Validação de tipo de arquivo
      const tiposPermitidos = ["image/jpeg", "image/png", "image/webp"];
      if (!tiposPermitidos.includes(arquivo.type)) {
        mostrarToast("Formato de imagem inválido. Escolha JPG, PNG ou WEBP.", "error");
        inputFotoArquivo.value = "";
        return;
      }

      // Validação de tamanho (máximo 5MB)
      if (arquivo.size > 5 * 1024 * 1024) {
        mostrarToast("A imagem deve ter no máximo 5MB.", "error");
        inputFotoArquivo.value = "";
        return;
      }

      arquivoFotoSelecionado = arquivo;
      flagRemoverFoto = false;

      // Gerar preview instantâneo
      const leitor = new FileReader();
      leitor.onload = (evento) => {
        previewModalImg.src = evento.target.result;
        previewModalImg.classList.remove("d-none");
        previewModalFallback.classList.add("d-none");
      };
      leitor.readAsDataURL(arquivo);
    });
  }

  if (btnRemoverFoto) {
    btnRemoverFoto.addEventListener("click", () => {
      arquivoFotoSelecionado = null;
      flagRemoverFoto = true;
      if (inputFotoArquivo) inputFotoArquivo.value = "";

      previewModalImg.onerror = null;
      previewModalImg.removeAttribute("src");
      previewModalImg.classList.add("d-none");
      previewModalFallback.classList.remove("d-none");
    });
  }

  // Máscara dinâmica no input de telefone
  if (inputTelefone) {
    inputTelefone.addEventListener("input", (e) => {
      e.target.value = aplicarMascaraTelefone(e.target.value);
    });
  }

  // ==========================================================================
  // SALVAR ALTERAÇÕES DO PERFIL
  // ==========================================================================

  if (formEditar) {
    formEditar.addEventListener("submit", async (e) => {
      e.preventDefault();

      const nomeVal = inputNome.value.trim();
      if (!nomeVal) {
        inputNome.classList.add("is-invalid");
        inputNome.focus();
        return;
      }
      inputNome.classList.remove("is-invalid");

      // Iniciar estado de carregamento
      if (btnSalvar) btnSalvar.classList.add("is-loading");

      const telefoneVal = inputTelefone.value.trim();
      const nascimentoVal = inputNascimento.value; // YYYY-MM-DD
      const enderecoVal = inputEndereco.value.trim();
      const cidadeVal = inputCidade.value.trim();
      const estadoVal = inputEstado.value.trim();

      // Preparar FormData para envio
      const formData = new FormData();
      formData.append("nome", nomeVal);
      formData.append("telefone", telefoneVal);
      formData.append("nascimento", nascimentoVal);
      formData.append("endereco", enderecoVal);
      formData.append("cidade", cidadeVal);
      formData.append("estado", estadoVal);

      if (flagRemoverFoto) {
        formData.append("remover_foto", "true");
      } else if (arquivoFotoSelecionado) {
        formData.append("foto", arquivoFotoSelecionado);
      }

      let backendIndisponivel = false;

      // 1. Tentar salvar no backend
      try {
        const token = localStorage.getItem("gaion_token");
        const endpointSalvar = token ? "/api/usuario/me" : `/api/usuario/${usuarioLogado.id}`;
        const resposta = await requisicaoApi(endpointSalvar, {
          method: "PUT",
          body: formData
        });

        // Sessão expirada tratada pelo authFetch
        if (!resposta) return;

        const resultado = await resposta.json().catch(() => null);

        if (!resposta.ok) {
          const msgErro = (resultado && resultado.mensagem) || "Não foi possível salvar as alterações no servidor.";
          mostrarToast(msgErro, "error");
          return;
        }

        if (resultado && resultado.usuario) {
          usuarioLogado = { ...usuarioLogado, ...resultado.usuario };
          try {
            localStorage.setItem("usuarioLogado", JSON.stringify(usuarioLogado));
          } catch (storageErr) {
            console.warn("Não foi possível atualizar o cache local:", storageErr);
          }
        }

        renderizarDadosPerfil(usuarioLogado);
        fecharModalEditar();
        mostrarToast("Perfil atualizado com sucesso!", "success");
      } catch (err) {
        console.warn("Backend indisponível no momento. Salvando alterações localmente:", err);
        backendIndisponivel = true;
      } finally {
        if (btnSalvar) btnSalvar.classList.remove("is-loading");
      }

      // 2. Fallback local somente quando o backend estiver offline/inacessível
      if (backendIndisponivel) {
        usuarioLogado.nome = nomeVal;
        usuarioLogado.telefone = telefoneVal;
        usuarioLogado.nascimento = nascimentoVal ? formatarDataParaExibicao(nascimentoVal) : "";
        usuarioLogado.endereco = enderecoVal;
        usuarioLogado.cidade = cidadeVal;
        usuarioLogado.estado = estadoVal;

        const fotoAnterior = usuarioLogado.foto;
        if (flagRemoverFoto) {
          usuarioLogado.foto = "";
        } else if (arquivoFotoSelecionado) {
          const base64Preview = previewModalImg.src;
          if (base64Preview && base64Preview.startsWith("data:")) {
            usuarioLogado.foto = base64Preview;
          }
        }

        let fotoIgnorada = false;
        try {
          localStorage.setItem("usuarioLogado", JSON.stringify(usuarioLogado));
        } catch (storageErr) {
          // Evita QuotaExceededError com imagens grandes em Base64
          usuarioLogado.foto = fotoAnterior;
          fotoIgnorada = true;
          try {
            localStorage.setItem("usuarioLogado", JSON.stringify(usuarioLogado));
          } catch (e2) {
            console.error("Erro ao salvar no localStorage:", e2);
          }
        }

        renderizarDadosPerfil(usuarioLogado);
        fecharModalEditar();
        mostrarToast(
          fotoIgnorada
            ? "Servidor indisponível. Dados salvos localmente, mas a foto excedeu o limite do navegador."
            : "Servidor indisponível. Alterações salvas apenas localmente.",
          "info"
        );
      }
    });
  }

  // ==========================================================================
  // EVENTOS DE ABERTURA E FECHAMENTO DO MODAL
  // ==========================================================================

  if (btnAbrirModal) btnAbrirModal.addEventListener("click", abrirModalEditar);
  if (btnAvatarQuick) btnAvatarQuick.addEventListener("click", abrirModalEditar);
  if (btnFecharModalX) btnFecharModalX.addEventListener("click", fecharModalEditar);
  if (btnCancelarModal) btnCancelarModal.addEventListener("click", fecharModalEditar);
  if (modalBackdrop) modalBackdrop.addEventListener("click", fecharModalEditar);

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && modalEditar && modalEditar.classList.contains("is-active")) {
      fecharModalEditar();
    }
  });

  // ==========================================================================
  // UTILITÁRIO DE NOTIFICAÇÕES (TOASTS)
  // ==========================================================================

  function mostrarToast(mensagem, tipo = "success") {
    const container = document.getElementById("toast-container");
    if (!container) return;

    const toast = document.createElement("div");
    toast.className = `toast toast-${tipo}`;

    let iconeSvg = "";
    if (tipo === "success") {
      iconeSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="#2E7D32" width="20" height="20"><path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/></svg>`;
    } else if (tipo === "error") {
      iconeSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="#C62828" width="20" height="20"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z"/></svg>`;
    } else {
      iconeSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="#1565C0" width="20" height="20"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z"/></svg>`;
    }

    toast.innerHTML = `
      ${iconeSvg}
      <span>${mensagem}</span>
    `;

    container.appendChild(toast);

    // Animação de entrada
    requestAnimationFrame(() => {
      toast.classList.add("show");
    });

    // Auto-remover após 4 segundos
    setTimeout(() => {
      toast.classList.remove("show");
      setTimeout(() => {
        toast.remove();
      }, 300);
    }, 4000);
  }

  // ==========================================================================
  // INICIALIZAÇÃO DA PÁGINA
  // ==========================================================================

  renderizarDadosPerfil(usuarioLogado);
  sincronizarComBackend(usuarioLogado.id);
});
