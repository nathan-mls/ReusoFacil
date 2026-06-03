function animarContador(el, fim, duracao) {
  const temSufixo = /[a-zA-Z%+]/.exec(fim);
  const numero = parseFloat(fim);
  const sufixo = temSufixo ? fim.slice(temSufixo.index) : '';
  const inicio = performance.now();

  function atualizar(agora) {
    const progresso = Math.min((agora - inicio) / duracao, 1);
    const easing = 1 - Math.pow(1 - progresso, 3);
    const atual = (numero * easing).toFixed(numero % 1 !== 0 ? 1 : 0);
    el.textContent = atual + sufixo;
    if (progresso < 1) requestAnimationFrame(atualizar);
  }

  requestAnimationFrame(atualizar);
}

function iniciarContadores() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      animarContador(el, el.dataset.alvo, 1500);
      observer.unobserve(el);
    });
  }, { threshold: 0.3 });

  document.querySelectorAll('.impact-n[data-alvo]').forEach(el => observer.observe(el));
}

document.addEventListener('DOMContentLoaded', () => {
  iniciarContadores();
});
