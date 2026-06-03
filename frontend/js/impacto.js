const CATS_PRINCIPAIS = [
  { id: 1, nome: 'Roupas',      emoji: '👕' },
  { id: 2, nome: 'Alimentos',   emoji: '🥦' },
  { id: 3, nome: 'Eletrônicos', emoji: '💻' },
  { id: 4, nome: 'Embalagens',  emoji: '📦' },
];

const NIVEIS = [
  { min: 600, nome: 'Mestre Verde', emoji: '🌟', classe: 'nivel-mestre' },
  { min: 300, nome: 'Consciente',   emoji: '🌿', classe: 'nivel-consciente' },
  { min: 100, nome: 'Reciclador',   emoji: '♻️', classe: 'nivel-reciclador' },
  { min: 0,   nome: 'Iniciante',    emoji: '🌱', classe: 'nivel-iniciante' },
];

function renderNivel(pontos) {
  const nivel = NIVEIS.find(n => pontos >= n.min);
  const el = document.getElementById('nivelBadge');
  el.className = `nivel-badge ${nivel.classe}`;
  el.innerHTML = `<span class="nivel-emoji" aria-hidden="true">${nivel.emoji}</span><span class="nivel-nome">${nivel.nome}</span>`;
}

function renderKpis(dados) {
  const kpis = [
    { n: String(dados.pontos),        label: 'Pontos acumulados' },
    { n: String(dados.dicas_lidas),   label: 'Dicas e artigos lidos' },
    { n: String(dados.cats_exploradas), label: 'Categorias exploradas' },
    { n: String(dados.favoritos),     label: 'Favoritos salvos' },
  ];
  document.getElementById('kpiGrid').innerHTML = kpis.map((k, i) => `
    <div class="col">
      <div class="kpi-card pop" style="animation-delay:${i * 50}ms">
        <div class="kpi-num">${k.n}</div>
        <div class="kpi-label">${k.label}</div>
      </div>
    </div>`).join('');
}

function renderProgresso(dicas_lidas, total_dicas) {
  const meta = total_dicas || 16;
  const atual = Math.min(dicas_lidas, meta);
  const pct = Math.round((atual / meta) * 100);
  document.getElementById('progressoNum').textContent = `${atual} / ${meta}`;
  document.getElementById('progressoBar').style.width = `${pct}%`;
  document.getElementById('progressoPct').textContent = `${pct}% da meta concluída`;
  document.querySelector('.progresso-bar-track')?.setAttribute('aria-valuenow', pct);
}

function renderCatsProgress(categorias_ids) {
  const ids = Array.isArray(categorias_ids) ? categorias_ids : [];
  document.getElementById('catsProgressGrid').innerHTML = CATS_PRINCIPAIS.map(cat => {
    const explorada = ids.includes(cat.id);
    return `
      <div class="col">
        <div class="cat-prog-item${explorada ? ' explorada' : ''}" title="${cat.nome} — ${explorada ? 'Categoria explorada' : 'Categoria ainda não explorada'}">
          <span class="cat-prog-emoji" aria-hidden="true" title="${cat.nome}">${cat.emoji}</span>
          <div class="cat-prog-info">
            <span class="cat-prog-nome">${cat.nome}</span>
            <span class="cat-prog-status${explorada ? ' status-ok' : ''}">${explorada ? '✓ Explorada' : 'Explore!'}</span>
          </div>
        </div>
      </div>`;
  }).join('');
}

function renderAchievements(dicasLidas = 0, favoritos = 0, catsExploradas = 0) {
  const conquistas = [
    { letter: 'I', name: 'Iniciante verde', desc: 'Leu sua 1ª dica',             unlocked: dicasLidas >= 1 },
    { letter: 'R', name: 'Reciclador',      desc: 'Salvou 5 favoritos',          unlocked: favoritos >= 5 },
    { letter: 'C', name: 'Consciente',      desc: 'Explorou 3 categorias',       unlocked: catsExploradas >= 3 },
    { letter: 'E', name: 'Explorador',      desc: 'Explorou todas as categorias', unlocked: catsExploradas >= 4 },
    { letter: 'L', name: 'Leitor ávido',   desc: 'Leu 15 dicas',                unlocked: dicasLidas >= 15 },
    { letter: 'V', name: 'Mestre verde',   desc: 'Leu 20 dicas',                unlocked: dicasLidas >= 20 },
  ];
  document.getElementById('conquistas').innerHTML = conquistas.map(a => `
    <div class="col">
      <div class="conquista-card${a.unlocked ? '' : ' locked'}">
        <div class="conquista-icon${a.unlocked ? ' unlocked' : ''}" aria-hidden="true">${a.letter}</div>
        <div class="conquista-name">${a.unlocked ? a.name : 'Bloqueada'}</div>
        <div class="conquista-desc">${a.desc}</div>
      </div>
    </div>`).join('');
}

async function renderActivity() {
  const container = document.getElementById('atividade');
  try {
    const items = await api.progresso.atividade();
    if (!items || !items.length) {
      container.innerHTML = `
        <div class="atividade-item">
          <span class="atividade-dot"></span>
          <span class="atividade-txt">Nenhuma atividade ainda. Comece explorando as dicas!</span>
        </div>`;
      return;
    }
    container.innerHTML = items.map((a, i) => {
      const acao = a.tipo === 'leitura' ? 'Leu' : 'Salvou';
      return `
        <div class="atividade-item${i < items.length - 1 ? ' has-border' : ''}">
          <span class="atividade-dot ${a.tipo}"></span>
          <span class="atividade-txt"><strong>${acao}:</strong> ${escHtml(a.titulo)}</span>
          <span class="atividade-cat-badge">${escHtml(a.categoria)}</span>
        </div>`;
    }).join('');
  } catch {
    container.innerHTML = `
      <div class="atividade-item">
        <span class="atividade-dot"></span>
        <span class="atividade-txt">Continue lendo dicas para acumular pontos</span>
        <span class="atividade-pts">+20 pts</span>
      </div>`;
  }
}

document.addEventListener('DOMContentLoaded', async () => {
  const gate = document.getElementById('impactoGate');
  const content = document.getElementById('impactoContent');

  if (!estaLogado()) {
    gate.classList.remove('hidden');
    return;
  }

  content.classList.remove('hidden');

  let dados = { pontos: 0, dicas_lidas: 0, cats_exploradas: 0, favoritos: 0, total_dicas: 16, categorias_ids: [] };
  try {
    const resposta = await api.progresso.buscar();
    dados = { ...dados, ...resposta };
  } catch { /* mantém zeros */ }

  renderNivel(dados.pontos);
  renderKpis(dados);
  renderProgresso(dados.dicas_lidas, dados.total_dicas);
  try { renderCatsProgress(dados.categorias_ids); } catch { /* ignora */ }
  try { renderAchievements(dados.dicas_lidas, dados.favoritos, dados.cats_exploradas); } catch { /* ignora */ }
  try { await renderActivity(); } catch { /* ignora */ }
});
