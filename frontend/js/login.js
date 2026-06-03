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

function validateEmail(value) {
  if (!value) return 'Informe seu e-mail.';
  if (/\s/.test(value)) return 'E-mail não pode conter espaços.';
  if (!EMAIL_RE.test(value)) return 'E-mail inválido. Ex: nome@gmail.com';
  return '';
}

function validateSenha(value) {
  if (!value) return 'Informe sua senha.';
  if (value.length < 8) return 'A senha deve ter no mínimo 8 caracteres.';
  return '';
}

document.querySelectorAll('.toggle-senha').forEach(btn => {
  btn.addEventListener('click', () => {
    const input = btn.closest('.input-float').querySelector('input');
    const showing = input.type === 'text';
    input.type = showing ? 'password' : 'text';
    btn.innerHTML = showing ? EYE_OPEN : EYE_OFF;
    btn.setAttribute('aria-label', showing ? 'Mostrar senha' : 'Ocultar senha');
  });
});

const emailInput = document.getElementById('email');
const senhaInput = document.getElementById('senha');
const form = document.getElementById('formLogin');

form.addEventListener('submit', async e => {
  e.preventDefault();

  const erroEmail = validateEmail(emailInput.value.trim());
  const erroSenha = validateSenha(senhaInput.value);

  erroEmail ? showError(emailInput, erroEmail) : clearError(emailInput);
  erroSenha ? showError(senhaInput, erroSenha) : clearError(senhaInput);

  if (erroEmail || erroSenha) return;

  const btn = form.querySelector('button[type="submit"]');
  btn.disabled = true;
  btn.textContent = 'Entrando...';

  try {
    const dados = await login({ email: emailInput.value.trim(), senha: senhaInput.value });

    if (dados.erro) {
      showError(emailInput, dados.erro);
      return;
    }

    const lembrar = document.getElementById('lembrarMe').checked;
    salvarSessao(dados.token, dados.usuario, lembrar);
    window.location.href = '../index.html';
  } catch {
    showError(emailInput, 'Erro de conexão. Tente novamente.');
  } finally {
    btn.disabled = false;
    btn.textContent = 'Entrar';
  }
});
