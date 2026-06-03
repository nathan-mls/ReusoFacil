const EYE_OPEN = `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>`;
const EYE_OFF = `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>`;

const EMAIL_RE = /^[a-zA-Z0-9._%+\-]{2,}@[a-zA-Z0-9\-]{2,}(\.[a-zA-Z0-9\-]+)*\.[a-zA-Z]{2,}$/;

function getErrorSpan(input) {
  return input.closest('.form-group').querySelector('.field-error');
}

function showError(input, message) {
  input.classList.add('input--error');
  const span = getErrorSpan(input);
  if (span) { span.textContent = message; span.classList.add('visible'); }
}

function clearError(input) {
  input.classList.remove('input--error');
  const span = getErrorSpan(input);
  if (span) { span.textContent = ''; span.classList.remove('visible'); }
}

function validateNome(value) {
  if (!value.trim()) return 'Informe seu nome completo.';
  return '';
}

function validateEmail(value) {
  if (!value) return 'Informe seu e-mail.';
  if (/\s/.test(value)) return 'E-mail não pode conter espaços.';
  if (!EMAIL_RE.test(value)) return 'E-mail inválido. Ex: nome@gmail.com';
  return '';
}

function validateSenha(value) {
  if (!value) return 'Informe uma senha.';
  if (value.length < 8) return 'A senha deve ter no mínimo 8 caracteres.';
  return '';
}

function validateConfirmar(value, senhaValue) {
  if (!value) return 'Confirme sua senha.';
  if (value !== senhaValue) return 'As senhas não coincidem.';
  return '';
}

document.querySelectorAll('.toggle-senha').forEach(btn => {
  btn.addEventListener('click', () => {
    const input = btn.closest('.input-float').querySelector('input');
    const visible = input.type === 'text';
    input.type = visible ? 'password' : 'text';
    btn.innerHTML = visible ? EYE_OFF : EYE_OPEN;
    btn.setAttribute('aria-label', visible ? 'Mostrar senha' : 'Ocultar senha');
  });
});

const nomeInput = document.getElementById('nome');
const emailInput = document.getElementById('email');
const senhaInput = document.getElementById('senha');
const confirmarInput = document.getElementById('confirmarSenha');
const form = document.getElementById('formCadastro');

form.addEventListener('submit', async e => {
  e.preventDefault();

  const erroNome = validateNome(nomeInput.value);
  const erroEmail = validateEmail(emailInput.value.trim());
  const erroSenha = validateSenha(senhaInput.value);
  const erroConfirmar = validateConfirmar(confirmarInput.value, senhaInput.value);

  erroNome ? showError(nomeInput, erroNome) : clearError(nomeInput);
  erroEmail ? showError(emailInput, erroEmail) : clearError(emailInput);
  erroSenha ? showError(senhaInput, erroSenha) : clearError(senhaInput);
  erroConfirmar ? showError(confirmarInput, erroConfirmar) : clearError(confirmarInput);

  if (erroNome || erroEmail || erroSenha || erroConfirmar) return;

  const btn = form.querySelector('button[type="submit"]');
  btn.disabled = true;
  btn.textContent = 'Criando conta...';

  try {
    const dados = await cadastrar({
      nome: nomeInput.value.trim(),
      email: emailInput.value.trim(),
      senha: senhaInput.value,
    });

    if (dados.erro) {
      const alvo = dados.erro.includes('E-mail já cadastrado') ? emailInput : nomeInput;
      showError(alvo, dados.erro);
      return;
    }

    salvarSessao(dados.token, dados.usuario);
    window.location.href = '../index.html';
  } catch {
    showError(nomeInput, 'Erro de conexão. Tente novamente.');
  } finally {
    btn.disabled = false;
    btn.textContent = 'Criar conta';
  }
});
