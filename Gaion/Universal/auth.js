/**
 * Gaion - Utilitário de Requisições Autenticadas
 */

// A URL base do seu backend Flask:
const API_URL = 'http://localhost:5000';

/**
 * authFetch: Faz requisições HTTP injetando o Token JWT automaticamente
 * @param {string} endpoint - A rota (ex: '/api/terrenos' ou URL completa)
 * @param {object} options - Opções do fetch (method, body, headers, etc.)
 */
window.authFetch = async function(endpoint, options = {}) {
  // 1. Pega o token salvo no navegador
  const token = localStorage.getItem('gaion_token');

  // 2. Prepara os cabeçalhos (headers)
  const headers = options.headers ? { ...options.headers } : {};

  // Se o usuário estiver logado, injeta o Bearer Token automaticamente!
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  // Se estiver enviando dados comuns e não passou Content-Type, define como JSON
  if (!headers['Content-Type'] && !(options.body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
  }

  // 3. Monta a URL completa se você passar apenas '/api/...'
  const url = endpoint.startsWith('http') ? endpoint : `${API_URL}${endpoint}`;

  try {
    // 4. Executa o fetch real do navegador
    const resposta = await fetch(url, {
      ...options,
      headers: headers
    });

    // 5. Se o servidor disser 401 (Token inválido ou expirado):
    if (resposta.status === 401) {
      alert("Sua sessão expirou. Por favor, faça login novamente.");
      
      // Limpa os dados do usuário
      localStorage.removeItem('gaion_token');
      localStorage.removeItem('usuarioLogado');

      // Redireciona para o login
      window.location.href = window.location.pathname.includes('/in/') 
        ? '../../Conta/login/login.html' 
        : '../Conta/login/login.html';

      return null;
    }

    return resposta;

  } catch (erro) {
    console.error("Erro na requisição autenticada:", erro);
    throw erro;
  }
};