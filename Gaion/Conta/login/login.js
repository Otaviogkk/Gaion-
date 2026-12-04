
document.addEventListener("DOMContentLoaded", () => {  
  const cpfInput = document.getElementById('cpf');
  // define maxlength para o formato com pontos e hífen
  cpfInput.setAttribute('maxlength', '14');

  cpfInput.addEventListener('input', (e) => {
    let valor = e.target.value.replace(/\D/g, ""); // remove tudo que não é número
    valor = valor.slice(0, 11);                    // limita a 11 dígitos

    // aplica a máscara
    valor = valor.replace(/^(\d{3})(\d)/, "$1.$2");
    valor = valor.replace(/^(\d{3})\.(\d{3})(\d)/, "$1.$2.$3");
    valor = valor.replace(/(\d{3})(\d{2})$/, "$1-$2");

    e.target.value = valor;
  });


  const checkbox = document.getElementById("caixinha");  
  checkbox.addEventListener('change', function() {
  const forms = document.querySelectorAll('.Vendedor, .container');
  forms.forEach(form => form.classList.toggle('Not'));
});

});

window.login = async function(event) {
  if (event) event.preventDefault();
  
  const email = document.getElementById('email').value;
  const senha = document.getElementById('senha').value;
  const isVendedor = document.getElementById('caixinha').checked;
  const cpf = isVendedor ? document.getElementById('cpf').value : null;

  const botaoLogin = document.getElementById('Login');

  if (!email || !senha) {
    alert("Por favor, preencha o e-mail e a senha.");
    return false;
  }

  try {
    botaoLogin.disabled = true;
    botaoLogin.value = "Entrando...."
    const response = await fetch('http://localhost:5000/api/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, senha, cpf })
    });
    
    const data = await response.json();
    if (response.ok) {
      alert(data.mensagem); // Pode ser trocado por um aviso mais bonito (ex: toast) futuramente
      const token = data.token || data.access_token;
      if (token) {
        localStorage.setItem("gaion_token", token);
      }
      if (data.usuario) {
        localStorage.setItem("usuarioLogado", JSON.stringify(data.usuario));
      }
      window.location.href = "../../in/iniciar.html";
    } else {
      alert("Erro: " + (data.mensagem || data.erro || "Erro desconhecido"));
    }
  } catch (error) {
    console.error("Erro ao tentar logar:", error);
    alert("Erro ao tentar conectar com o servidor. Verifique se a API está rodando.");
  } finally {
      botaoLogin.disabled = false;
      botaoLogin.value = "Entrar";
    }
  return false;
};