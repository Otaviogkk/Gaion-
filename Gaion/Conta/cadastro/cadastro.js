const dia = document.getElementById('dia');
const mes = document.getElementById('mes');
const ano = document.getElementById('ano');

const anoAtual = new Date().getFullYear();

// DIA
dia.addEventListener('input', function () {
  if (Number(this.value) > 31) {
    this.value = 31;
  }

  if (this.value.length === 2) {
    mes.focus();
  }
});

// MÊS
mes.addEventListener('input', function () {
  if (Number(this.value) > 12) {
    this.value = 12;
  }

  if (this.value.length === 2) {
    ano.focus();
  }
});

// ANO
ano.addEventListener('input', function () {
  this.value = this.value.slice(0, 4);

  if (Number(this.value) > anoAtual) {
    this.value = anoAtual;
  }

  validarData();
});

// Apenas números
[dia, mes, ano].forEach(input => {
  input.addEventListener('input', function () {
    this.value = this.value.replace(/[^0-9]/g, '');
  });
});

// VALIDAR DATA REAL
function validarData() {
  const d = Number(dia.value);
  const m = Number(mes.value);
  const a = Number(ano.value);

  if (
    dia.value.length === 2 &&
    mes.value.length === 2 &&
    ano.value.length === 4
  ) {
    const data = new Date(a, m - 1, d);

    const dataValida =
      data.getFullYear() === a &&
      data.getMonth() === m - 1 &&
      data.getDate() === d;

    if (!dataValida) {
      alert('Data inválida');
      dia.value = '';
      mes.value = '';
      ano.value = '';
      dia.focus();
    }
  }
}

// Lógica de CPF e Checkbox Vendedor
const cpfInput = document.getElementById('cpf');
if (cpfInput) {
  cpfInput.setAttribute('maxlength', '14');
  cpfInput.addEventListener('input', (e) => {
    let valor = e.target.value.replace(/\D/g, "");
    valor = valor.slice(0, 11);
    valor = valor.replace(/^(\d{3})(\d)/, "$1.$2");
    valor = valor.replace(/^(\d{3})\.(\d{3})(\d)/, "$1.$2.$3");
    valor = valor.replace(/(\d{3})(\d{2})$/, "$1-$2");
    e.target.value = valor;
  });
}


const checkbox = document.getElementById("caixinha");
if (checkbox) {
  checkbox.addEventListener('change', function() {
    const elements = document.querySelectorAll('.Vendedor, .container');
    elements.forEach(el => el.classList.toggle('Not'));
  });
}

// A caixinha da tela:
const campoSenha = document.getElementById('senha');
const barraForca = document.getElementById('barra-forca');
const textoForca = document.getElementById('texto-forca');

function contemDadosPessoais(senha) {
  const senhaMinuscula = senha.toLowerCase();

  // 1. Pega os valores atuais dos outros campos da tela
  const nome = document.getElementById('name').value.trim().toLowerCase();
  const email = document.getElementById('e-mail').value.trim().toLowerCase();
  const dia = document.getElementById('dia').value;
  const mes = document.getElementById('mes').value;
  const ano = document.getElementById('ano').value;

  // Checa nome (se tiver mais de 2 letras e estiver dentro da senha)
  if (nome.length >= 3 && senhaMinuscula.includes(nome)) {
    return 'A senha não pode conter o seu nome!';
  }

  // Checa a primeira parte do e-mail (antes do @)
  if (email.includes('@')) {
    const usuarioEmail = email.split('@')[0];
    if (usuarioEmail.length >= 3 && senhaMinuscula.includes(usuarioEmail)) {
      return 'A senha não pode conter o seu e-mail!';
    }
  }

  // Checa data de nascimento (ex: 2000 ou 15082000)
  if (ano && senhaMinuscula.includes(ano)) {
    return 'A senha não pode conter o seu ano de nascimento!';
  }
  if (dia && mes && ano) {
    const dataJunta = `${dia}${mes}${ano}`;
    if (senhaMinuscula.includes(dataJunta)) {
      return 'A senha não pode ser a sua data de nascimento!';
    }
  }

  return null; // Não contém dados pessoais! Tudo limpo.
}

// Função que testa o TEXTO:

function calcularForcaSenha(texto) {
  const temTamanhoMinimo = texto.length >= 8;
  const temNumero = /[0-9]/.test(texto);
  const temMaiuscula = /[A-Z]/.test(texto);
  const temMinuscula = /[a-z]/.test(texto);
  const temEspecial = /[^A-Za-z0-9]/.test(texto); // Reconhece @, &, #, !, $, etc.

  if (texto.length < 6) {
    return { nivel: 'muito_fraca', texto: 'Muito curta (mínimo 6 caracteres)', cor: '#d32f2f', barra: '25%' };
  }

  // Monta a lista do que ainda está faltando:
  const faltam = [];
  if (!temTamanhoMinimo) faltam.push('mínimo 8 caracteres');
  if (!temNumero) faltam.push('números');
  if (!temMaiuscula) faltam.push('letra maiúscula');
  if (!temMinuscula) faltam.push('letra minúscula');
  if (!temEspecial) faltam.push('símbolo');

  // Se faltam 2 ou mais coisas: Fraca
  if (faltam.length >= 2) {
    return { 
      nivel: 'fraca', 
      texto: 'Fraca (falta: ' + faltam.join(', ') + ')', 
      cor: '#e65100', 
      barra: '45%' 
    };
  }

  // Se falta só 1 coisa: Média
  if (faltam.length === 1) {
    return { 
      nivel: 'media', 
      texto: 'Média (falta apenas: ' + faltam[0] + ')', 
      cor: '#fbc02d', 
      barra: '75%' 
    };
  }

  // Se não falta nada: Forte!
  return { 
    nivel: 'forte', 
    texto: 'Senha forte e segura!', 
    cor: '#2e7d32', 
    barra: '100%' 
  };
}

  // 1. Primeiro verifica se tem dados pessoais:
campoSenha.addEventListener('input', () => {
  const texto = campoSenha.value;

  if (texto.length === 0) {
    barraForca.style.width = '0%';
    textoForca.textContent = '';
    return;
  }

  // 1. Primeiro verifica se tem dados pessoais:
  const avisoPessoal = contemDadosPessoais(texto);
  if (avisoPessoal) {
    barraForca.style.width = '20%';
    barraForca.style.backgroundColor = '#d32f2f'; // Vermelho
    textoForca.textContent = avisoPessoal;
    textoForca.style.color = '#d32f2f';
    return;
  }

  // 2. Se não tem dados pessoais, mede a força real:
  const resultado = calcularForcaSenha(texto);
  barraForca.style.width = resultado.barra;
  barraForca.style.backgroundColor = resultado.cor;
  textoForca.textContent = resultado.texto;
  textoForca.style.color = resultado.cor;
});
const email = document.getElementById('e-mail')
  function emailEhValido(email){
  const padrao = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return padrao.test(email);
  }

  const erroEmail = document.getElementById('erro-email');
  email.addEventListener('input', () => {
  const valor = email.value.trim();
  if (valor === '') {
    erroEmail.textContent = '';
    email.classList.remove('input-invalido', 'input-valido');
    return;
  }
  if (emailEhValido(valor)) {
    erroEmail.textContent = '';
    email.classList.remove('input-invalido');
    email.classList.add('input-valido'); // Borda verde suave
  } else {
    erroEmail.textContent = 'Digite um e-mail válido (ex: seu@email.com)';
    email.classList.remove('input-valido');
    email.classList.add('input-invalido'); // Borda vermelha
  }
});
window.cadastrar = async function(event) {
  if (event) event.preventDefault();

  const nome = document.getElementById('name').value;
  const email = document.getElementById('e-mail').value;
  const senha = document.getElementById('senha').value;
  
  const dia = document.getElementById('dia').value;
  const mes = document.getElementById('mes').value;
  const ano = document.getElementById('ano').value;
  
  const isVendedor = document.getElementById('caixinha').checked;
  const cpf = isVendedor ? document.getElementById('cpf').value : null;
  const id = isVendedor ? document.getElementById('ID').value : null;

  if (!nome || !email || !senha || !dia || !mes || !ano) {
    alert("Por favor, preencha todos os campos obrigatórios.");
    return false;
  }

  
  try {
    const response = await fetch('http://localhost:5000/api/cadastro', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nome, email, senha, dia, mes, ano, cpf, id, is_vendedor: isVendedor })
    });

    const data = await response.json();

    if (response.ok) {
      alert(data.mensagem);

      const token = data.token || data.access_token;
      if (token) {
        localStorage.setItem("gaion_token", token);
        if (data.usuario) {
          localStorage.setItem("usuarioLogado", JSON.stringify(data.usuario));
        }
        window.location.href = "../../in/iniciar.html";
      } else {
        window.location.href = "../login/login.html";
      }
    } else {
      alert("Erro: " + (data.mensagem || data.erro || "Erro desconhecido"));
    }
  } catch (error) {
    console.error("Erro ao tentar cadastrar:", error);
    alert("Erro ao tentar conectar com o servidor. Verifique se a API está rodando na porta 5000.");
  }
  
  return false;
};