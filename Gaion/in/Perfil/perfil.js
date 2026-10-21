document.addEventListener("DOMContentLoaded", () => {
  // Puxar informações do localStorage, gravadas pelo login.js
  const usuarioLogadoStr = localStorage.getItem("usuarioLogado");

  if (usuarioLogadoStr) {
    const usuarioLogado = JSON.parse(usuarioLogadoStr);
    
    // Atualizar os elementos com os dados reais do banco
    const elNomeTopo = document.getElementById("perfil-nome-topo");
    const elEmail = document.getElementById("perfil-email");
    const elNomeDetalhe = document.getElementById("perfil-nome-detalhe");
    const elNascimento = document.getElementById("perfil-nascimento");
    
    if (elNomeTopo) elNomeTopo.textContent = usuarioLogado.nome;
    if (elEmail) elEmail.textContent = usuarioLogado.email;
    if (elNomeDetalhe) elNomeDetalhe.textContent = usuarioLogado.nome;
    if (elNascimento && usuarioLogado.nascimento) elNascimento.textContent = usuarioLogado.nascimento;
    
    if (usuarioLogado.is_vendedor) {
      const cardTerrenos = document.getElementById("terrenos-anunciados");
      if (cardTerrenos) {
        cardTerrenos.style.display = "flex";
        
        // Buscar no banco a quantidade real de terrenos desse usuário
        fetch(`http://localhost:5000/api/usuario/${usuarioLogado.id}/terrenos/count`)
          .then(res => res.json())
          .then(data => {
            const spanAnunciados = document.getElementById("anunciados");
            if (spanAnunciados && data.count !== undefined) {
              spanAnunciados.textContent = data.count;
            }
          })
          .catch(err => console.error("Erro ao buscar quantidade de terrenos:", err));
      }
    }
    
  } else {
    // Se tentar acessar o perfil sem estar logado
    alert("Você precisa fazer login para acessar o perfil.");
    window.location.href = "../../Conta/login/login.html";
  }
});
