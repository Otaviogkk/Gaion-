document.addEventListener('DOMContentLoaded', () => {
  // Pegar o prefixo para corrigir os caminhos das pastas dinamicamente
  const scriptTag = document.querySelector('script[src*="sidebar.js"]');
  const prefix = scriptTag ? scriptTag.getAttribute('data-prefix') || '../' : '../';

  // Injetar o CSS da sidebar dinamicamente para não precisar colocar <link> em todo HTML
  const cssLink = document.createElement("link");
  cssLink.rel = "stylesheet";
  cssLink.href = `${prefix}Universal/sidebar.css`;
  document.head.appendChild(cssLink);
  const usuarioLogadoStr = localStorage.getItem("usuarioLogado");
  const usuarioLogado = usuarioLogadoStr ? JSON.parse(usuarioLogadoStr) : null;
  // Verifica is_vendedor como booleano (suporta int 1 e bool true)
  const isVendedor = usuarioLogado && (usuarioLogado.is_vendedor === true || usuarioLogado.is_vendedor === 1);

  function _buildPainelLink(prefix) {
    return `<a href="${prefix}in/Painel/painel.html" class="bnt-min"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 -960 960 960" fill="currentColor"><path d="M520-600v-240h320v240H520ZM120-440v-400h320v400H120Zm400 320v-400h320v400H520Zm-400 0v-240h320v240H120Zm80-400h160v-240H200v240Zm400 320h160v-240H600v240Zm0-480h160v-80H600v80ZM200-200h160v-80H200v80Zm160-320Zm240-160Zm0 240ZM360-280Z"/></svg><span>Painel</span></a>`;
  }

  const painelLink = isVendedor ? _buildPainelLink(prefix) : '';

  const sidebarHTML = `
  <aside class="sidebar">
    <header>
      <a href="${prefix}in/iniciar.html">
      <svg viewBox="0 0 673 481" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M468.614 480.322H57.7119L102.175 398.807H411.442L573.981 82.1937H673L468.614 480.322ZM573.981 82.1937H274.873L102.175 398.807H0.540039L217.701 0.679077H615.828L573.981 82.1937Z" fill="currentColor"/><path d="M292.964 190.775H401.544L347.254 299.355H238.674L292.964 190.775Z" fill="currentColor"/></svg>
      <span>Gaion</span>
    </a>
    </header>
    <ul class="aside-cont">
      <li>
        <a href="${prefix}in/busca/busca.html">
<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 130 77"><path fill="currentColor" d="M0 39.5C0 35.91 1.86 33 4.154 33h111.692c2.294 0 4.154 2.91 4.154 6.5s-1.86 6.5-4.154 6.5H4.154C1.86 46 0 43.09 0 39.5M0 64.5C0 60.91 1.86 58 4.154 58h111.692c2.294 0 4.154 2.91 4.154 6.5s-1.86 6.5-4.154 6.5H4.154C1.86 71 0 68.09 0 64.5M0 11.5C0 7.91 1.86 5 4.154 5h111.692C118.14 5 120 7.91 120 11.5s-1.86 6.5-4.154 6.5H4.154C1.86 18 0 15.09 0 11.5"/><path fill="currentColor" d="M40 65c0 6.627-5.373 12-12 12s-12-5.373-12-12 5.373-12 12-12 12 5.373 12 12M77 40c0 6.627-5.373 12-12 12s-12-5.373-12-12 5.373-12 12-12 12 5.373 12 12M109 12c0 6.627-5.373 12-12 12s-12-5.373-12-12S90.373 0 97 0s12 5.373 12 12"/></svg>

          <span>Flitor</span>
        </a>
      </li>
      <li>
        <a href="#">
          <svg xmlns="http://www.w3.org/2000/svg"  viewBox="0 -960 960 960" fill="currentColor"><path d="M200-120v-640q0-33 23.5-56.5T280-840h400q33 0 56.5 23.5T760-760v640L480-240 200-120Zm80-122 200-86 200 86v-518H280v518Zm0-518h400-400Z"/></svg>
          <span>Salvos</span>
        </a>
      </li>
      <li>
        <a href="#">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 -960 960 960" fill="currentColor"><path d="M160-120q-33 0-56.5-23.5T80-200v-560q0-33 23.5-56.5T160-840h640q33 0 56.5 23.5T880-760v560q0 33-23.5 56.5T800-120H160Zm0-80h640v-560H160v560Zm80-80h480v-80H240v80Zm0-160h160v-240H240v240Zm240 0h240v-80H480v80Zm0-160h240v-80H480v80ZM160-200v-560 560Z"/></svg>
        <span>notícias</span>
        </a>
      </li>
      <li>
        <a href="#">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 -960 960 960" fill="currentColor"><path d="M80-120v-720h400v160h400v560H80Zm80-80h80v-80h-80v80Zm0-160h80v-80h-80v80Zm0-160h80v-80h-80v80Zm0-160h80v-80h-80v80Zm160 480h80v-80h-80v80Zm0-160h80v-80h-80v80Zm0-160h80v-80h-80v80Zm0-160h80v-80h-80v80Zm160 480h320v-400H480v80h80v80h-80v80h80v80h-80v80Zm160-240v-80h80v80h-80Zm0 160v-80h80v80h-80Z"/></svg>
        <span>Empresa</span>
        </a>
      </li>
    </ul>
    <ul class="aside-cont-bottom">
      <li>
        <a href="#" id="user-btn">
          <svg viewBox="0 0 28 27" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M14 0C21.732 0 28 6.24884 28 13.957L27.9951 14.3164C27.8035 21.8305 21.6112 27 14 27C6.3888 27 0.196501 21.8305 0.00488281 14.3164L0 13.957C0 6.24884 6.26801 0 14 0ZM14 2C7.36677 2 2 7.35921 2 13.957C2.00002 16.5285 2.83216 18.8095 4.26562 20.6221C5.37688 19.8792 6.67799 19.4747 8.01953 19.4746H19.1289C20.5697 19.4746 22.2901 19.9427 23.5947 20.7939C25.1135 18.9547 26 16.6106 26 13.957C26 7.35921 20.6332 2 14 2ZM14.0547 6C15.6606 6 17.2014 6.6094 18.3369 7.69336C19.4722 8.77728 20.1104 10.2475 20.1104 11.7803C20.1103 13.3131 19.4723 14.7833 18.3369 15.8672C17.2014 16.9511 15.6606 17.5596 14.0547 17.5596C12.4489 17.5595 10.9089 16.9511 9.77344 15.8672C8.63797 14.7833 8.00008 13.3131 8 11.7803C8 10.2474 8.63805 8.7773 9.77344 7.69336C10.9089 6.60947 12.4489 6.00008 14.0547 6Z" fill="currentColor"/></svg>
          <span>Usuario</span>
        </a>
        <div class="min-cont" id="min-cont">
          <div class="min-aside-cont">
                  <a href="${prefix}in/Perfil/perfil.html" class="bnt-min"><svg viewBox="0 0 28 27" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M14 0C21.732 0 28 6.24884 28 13.957L27.9951 14.3164C27.8035 21.8305 21.6112 27 14 27C6.3888 27 0.196501 21.8305 0.00488281 14.3164L0 13.957C0 6.24884 6.26801 0 14 0ZM14 2C7.36677 2 2 7.35921 2 13.957C2.00002 16.5285 2.83216 18.8095 4.26562 20.6221C5.37688 19.8792 6.67799 19.4747 8.01953 19.4746H19.1289C20.5697 19.4746 22.2901 19.9427 23.5947 20.7939C25.1135 18.9547 26 16.6106 26 13.957C26 7.35921 20.6332 2 14 2ZM14.0547 6C15.6606 6 17.2014 6.6094 18.3369 7.69336C19.4722 8.77728 20.1104 10.2475 20.1104 11.7803C20.1103 13.3131 19.4723 14.7833 18.3369 15.8672C17.2014 16.9511 15.6606 17.5596 14.0547 17.5596C12.4489 17.5595 10.9089 16.9511 9.77344 15.8672C8.63797 14.7833 8.00008 13.3131 8 11.7803C8 10.2474 8.63805 8.7773 9.77344 7.69336C10.9089 6.60947 12.4489 6.00008 14.0547 6Z" fill="currentColor"/></svg><span>Perfil</span></a>
                  ${painelLink}
                  <a href="#" class="bnt-min" onclick="window.fazerLogout(event);"><svg xmlns="http://www.w3.org/2000/svg"  viewBox="0 -960 960 960" fill="currentColor"  ><path d="M200-120q-33 0-56.5-23.5T120-200v-560q0-33 23.5-56.5T200-840h280v80H200v560h280v80H200Zm440-160-55-58 102-102H360v-80h327L585-622l55-58 200 200-200 200Z"/></svg><span>Sair</span></a>

          </div>    
        </div>
      </li>
    </ul>
  </aside>
  `;

  document.body.insertAdjacentHTML('afterbegin', sidebarHTML);

  const userBtn = document.getElementById("user-btn");
  const minCont = document.getElementById("min-cont");

  if (userBtn && minCont) {
    userBtn.addEventListener("click", (e) => {
      e.preventDefault();
      minCont.classList.toggle("active");
    });

    document.addEventListener("click", (e) => {
      if (!userBtn.contains(e.target) && !minCont.contains(e.target)) {
        const wasActive = minCont.classList.contains("active");
        minCont.classList.remove("active");
        if (wasActive && desktopQuery.matches && !sidebar.contains(e.target)) {
          sidebar.classList.remove("collapsed");
        }
      }
    });
  }

  const sidebar = document.querySelector(".sidebar");
  const desktopQuery = window.matchMedia("(min-width: 1025px)");
let openTimeout;
let closeTimeout;

function open(e) {
  clearTimeout(closeTimeout);

  openTimeout = setTimeout(() => {
    if (!sidebar.contains(e.relatedTarget)) {
      sidebar.classList.add("collapsed");
    }
  }, 300); // Delay de 300 ms
}

function close(e) {
  clearTimeout(openTimeout);

  closeTimeout = setTimeout(() => {
    if (!sidebar.contains(e.relatedTarget) && !(minCont && minCont.classList.contains("active"))) {
      sidebar.classList.remove("collapsed"); 
    }
  }, 300); // Delay de 300 ms
}

function updateSidebarBehavior() {
  if (desktopQuery.matches) {
    sidebar.addEventListener("mouseenter", open);
    sidebar.addEventListener("mouseleave", close);
  } else {
    sidebar.classList.remove("collapsed");
    sidebar.removeEventListener("mouseenter", open);
    sidebar.removeEventListener("mouseleave", close);

    clearTimeout(openTimeout);
    clearTimeout(closeTimeout);
  }
}

  desktopQuery.addEventListener("change", updateSidebarBehavior);
  updateSidebarBehavior();

  window.fazerLogout = function(event){
    if (event) event.preventDefault();
    localStorage.removeItem('usuarioLogado');
    localStorage.removeItem('gaion_token');  
    const scriptTag = document.querySelector('script[src*="sidebar.js"]');
    const prefix = scriptTag ? scriptTag.getAttribute('data-prefix') || '../' : '../';
    window.location.href = `${prefix}Conta/index.html`;
  }

  // Verifica is_vendedor via API em background e adiciona o link do Painel se necessário
  // (corrige sessões antigas onde is_vendedor pode estar desatualizado no localStorage)
  const tokenSalvo = localStorage.getItem('gaion_token');
  if (tokenSalvo && !isVendedor) {
    fetch('http://localhost:5000/api/usuario/me', {
      headers: { 'Authorization': `Bearer ${tokenSalvo}` }
    })
    .then(r => r.ok ? r.json() : null)
    .then(userData => {
      if (userData && (userData.is_vendedor === true || userData.is_vendedor === 1)) {
        // Atualiza o localStorage com o dado correto
        const userAtual = JSON.parse(localStorage.getItem('usuarioLogado') || '{}');
        userAtual.is_vendedor = true;
        localStorage.setItem('usuarioLogado', JSON.stringify(userAtual));

        // Adiciona o link do Painel dinamicamente no menu
        const minAside = document.querySelector('.min-aside-cont');
        if (minAside) {
          const perfilLink = minAside.querySelector('a[href*="perfil"]');
          const novoLink = document.createElement('div');
          novoLink.innerHTML = _buildPainelLink(prefix);
          if (perfilLink && perfilLink.nextSibling) {
            minAside.insertBefore(novoLink.firstChild, perfilLink.nextSibling);
          } else if (minAside.firstChild) {
            minAside.insertBefore(novoLink.firstChild, minAside.firstChild.nextSibling);
          } else {
            minAside.appendChild(novoLink.firstChild);
          }
        }
      }
    })
    .catch(() => {}); // Silencia erro se API não estiver rodando
  }

});
