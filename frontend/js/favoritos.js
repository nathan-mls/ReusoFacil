function escHtml(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

const CAT_COLORS = {
  'Roupas': { bg: '#FEF0E1', ink: '#854F0B', bar: '#E8921A' },
  'Alimentos': { bg: '#E8F8EF', ink: '#1A6B2E', bar: '#2E7D32' },
  'Eletrônicos': { bg: '#EEEDFE', ink: '#534AB7', bar: '#7B6FE8' },
  'Embalagens': { bg: '#FDEAEA', ink: '#A32D2D', bar: '#D94F4F' },
  'Reciclagem': { bg: '#E8F8EF', ink: '#1A6B2E', bar: '#2E7D32' },
  'Consumo': { bg: '#FAEEDA', ink: '#633806', bar: '#C07828' },
  'Cidades': { bg: '#EAF3DE', ink: '#1A4D20', bar: '#4CAF50' },
};

const STORAGE_KEY = 'reusofacil_favoritos';

let favorites = [];
let useApi = false;
let currentFilter = 'Todos';

/* ---- Helpers ---- */
function formatarData(isoString) {
  const diff = Date.now() - new Date(isoString).getTime();
  const dias = Math.floor(diff / 86400000);
  if (dias === 0) return 'Salvo hoje';
  if (dias === 1) return 'Salvo ontem';
  return `Salvo há ${dias} dias`;
}

function setLoading(on) {
  document.getElementById('favLoading').classList.toggle('hidden', !on);
  document.getElementById('favGrid').style.display = on ? 'none' : '';
}

/* ---- Carrega favoritos ---- */
async function carregarFavoritos() {
  setLoading(true);

  if (estaLogado()) {
    document.getElementById('bannerLogin').classList.add('hidden');
    try {
      const dados = await api.favoritos.listar();
      favorites = dados.map(d => ({
        id: d.id,
        cat: d.categoria,
        title: d.titulo,
        body: d.descricao,
        when: formatarData(d.salvo_em),
      }));
      useApi = true;
      setLoading(false);
      return;
    } catch (err) {
      console.error('[favoritos] erro ao carregar:', err.message);
      setLoading(false);
      document.getElementById('favGrid').innerHTML = `
        <div class="fav-empty">
          <div class="fav-empty-emoji" role="img" aria-label="Atenção">⚠️</div>
          <div class="fav-empty-title">Não foi possível carregar</div>
          <div class="fav-empty-sub">Verifique se o servidor está ativo e tente recarregar a página.</div>
        </div>`;
      return;
    }
  }

  const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
  // Mantém só itens com ID numérico real do banco (remove dados legados)
  favorites = saved.filter(f => Number.isInteger(Number(f.id)) && f.id !== null);
  if (favorites.length !== saved.length) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(favorites));
  }
  useApi = false;
  setLoading(false);
}

async function removerFavorito(id) {
  if (useApi) {
    try { await api.favoritos.remover(id); }
    catch (err) {
      console.error('[favoritos] erro ao remover:', err.message);
      return;
    }
  } else {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(favorites.filter(f => f.id !== id)));
  }
  favorites = favorites.filter(f => f.id !== id);
  render();
}

/* ---- Filtros ---- */
function renderFiltros() {
  const cats = [...new Set(favorites.map(f => f.cat))];
  const bar = document.getElementById('filterBar');

  bar.innerHTML = ['Todos', ...cats].map(cat => {
    const count = cat === 'Todos' ? favorites.length : favorites.filter(f => f.cat === cat).length;
    const active = currentFilter === cat ? ' active' : '';
    return `<button class="filter-btn${active}" data-filter="${cat}">${cat} (${count})</button>`;
  }).join('');
}

function iniciarFiltros() {
  const bar = document.getElementById('filterBar');
  bar.addEventListener('click', e => {
    const btn = e.target.closest('.filter-btn');
    if (!btn) return;
    currentFilter = btn.dataset.filter;
    bar.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    renderGrid();
  });
}

/* ---- Cabeçalho ---- */
function renderHeader() {
  const total = favorites.length;
  const subtitle = total === 0
    ? 'Você ainda não salvou nenhuma dica'
    : `${total} ${total === 1 ? 'dica salva' : 'dicas salvas'} para consultar depois`;

  document.getElementById('favSubtitle').textContent = subtitle;
  document.getElementById('favCount').textContent = total > 0 ? `${total} salvas` : '';
}

/* ---- Grid ---- */
function renderGrid() {
  const grid = document.getElementById('favGrid');
  const list = currentFilter === 'Todos'
    ? favorites
    : favorites.filter(f => f.cat === currentFilter);

  if (list.length === 0) {
    const semFiltro = currentFilter === 'Todos';
    grid.innerHTML = `
      <div class="fav-empty">
        <div class="fav-empty-emoji" role="img" aria-label="${semFiltro ? 'Marcador' : 'Pesquisa'}">${semFiltro ? '🔖' : '🔍'}</div>
        <div class="fav-empty-title">${semFiltro ? 'Nenhum favorito ainda' : `Nenhum favorito em "${currentFilter}"`}</div>
        <div class="fav-empty-sub">${semFiltro
        ? 'Explore as dicas de educação e categorias e salve as que achar úteis.'
        : 'Tente outro filtro ou explore novas dicas.'}</div>
        ${semFiltro
        ? ''
        : `<button class="fav-empty-btn" id="btnVerTodos" style="border:none;cursor:pointer">Ver todos</button>`}
      </div>`;

    grid.querySelector('#btnVerTodos')?.addEventListener('click', () => {
      currentFilter = 'Todos';
      document.querySelector('[data-filter="Todos"]')?.classList.add('active');
      document.querySelectorAll('.filter-btn:not([data-filter="Todos"])').forEach(b => b.classList.remove('active'));
      renderGrid();
    });
    return;
  }

  grid.innerHTML = list.map((it, i) => {
    const c = CAT_COLORS[it.cat] ?? CAT_COLORS['Alimentos'];
    return `
      <div class="fav-card" style="animation-delay:${i * 40}ms">
        <div class="fav-card-top" style="background:${c.bar}"></div>
        <div class="fav-card-body">
          <span class="fav-cat-badge" style="background:${c.bg};color:${c.ink}">${escHtml(it.cat)}</span>
          <h3 class="fav-title">${escHtml(it.title)}</h3>
          <p class="fav-body">${escHtml(it.body)}</p>
        </div>
        <div class="fav-card-footer">
          <span class="fav-when">${escHtml(it.when)}</span>
          <button class="btn-remover" data-id="${it.id}">♥ Remover</button>
        </div>
      </div>`;
  }).join('');
}

/* ---- Render completo ---- */
function render() {
  renderHeader();
  renderFiltros();
  renderGrid();
}

/* ---- Init ---- */
document.addEventListener('DOMContentLoaded', async () => {
  await carregarFavoritos();
  iniciarFiltros();
  render();

  document.getElementById('favGrid').addEventListener('click', e => {
    const btn = e.target.closest('.btn-remover');
    if (btn) removerFavorito(Number(btn.dataset.id) || btn.dataset.id);
  });
});