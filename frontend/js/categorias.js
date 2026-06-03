const SLUG_TO_ID = { roupas: 1, alimentos: 2, eletronicos: 3, embalagens: 4 };

const CATEGORIA_DATA = {
  roupas: {
    emoji: '👕',
    label: 'Roupas',
    sub: 'Dicas para consumir moda de forma consciente',
    stats: [
      { n: '92M',  label: 'ton de roupa descartada por ano',     tone: 'warm'   },
      { n: '2ª',   label: 'indústria mais poluente do mundo',     tone: 'red'    },
      { n: '≈10x', label: 'mais peças produzidas que em 2000',   tone: 'indigo' },
    ],
    tips: [
      { n: '01', title: 'Compre menos, escolha bem.',    body: 'Antes de comprar uma peça nova, pergunte: vou usar pelo menos 30 vezes? Se não, pense duas vezes.' },
      { n: '02', title: 'Doe roupas em bom estado.',     body: 'Brechós, ONGs e bazares de bairro recebem doações e dão nova vida às peças.' },
      { n: '03', title: 'Transforme camisetas velhas.',  body: 'Vire panos de limpeza, ecobags ou tapetes de retalho — DIY simples.' },
      { n: '04', title: 'Mapeie pontos de coleta.',      body: 'Procure ecopontos têxteis na sua cidade — temos uma lista atualizada no Mapa.' },
    ],
  },
  alimentos: {
    emoji: '🥦',
    label: 'Alimentos',
    sub: 'Reduza o desperdício na cozinha',
    stats: [
      { n: '30%', label: 'da comida produzida vai para o lixo',          tone: 'warm'   },
      { n: '1/3', label: 'do desperdício acontece em casa',               tone: 'red'    },
      { n: '8%',  label: 'das emissões globais vêm desse desperdício',   tone: 'indigo' },
    ],
    tips: [
      { n: '01', title: 'Planeje o cardápio da semana.', body: 'Cardápio + lista de compras = menos compra por impulso e menos desperdício.' },
      { n: '02', title: 'Cascas e talos viram comida.',  body: 'Use cascas em sucos, talos em refogados, sementes torradas em saladas.' },
      { n: '03', title: 'Composte os restos orgânicos.', body: 'Uma composteira doméstica devolve nutrientes ao solo em vez de lotar aterros.' },
      { n: '04', title: 'Congele antes de estragar.',    body: 'Frutas maduras viram smoothie; pão amanhecido vira torrada — congele a tempo.' },
    ],
  },
  eletronicos: {
    emoji: '💻',
    label: 'Eletrônicos',
    sub: 'Descarte correto e vida útil mais longa',
    stats: [
      { n: '62Mt', label: 'de e-lixo produzidos no mundo em 2024', tone: 'warm'   },
      { n: '22%',  label: 'apenas é coletado formalmente',          tone: 'red'    },
      { n: '+5x',  label: 'mais valor recuperado quando reciclado', tone: 'indigo' },
    ],
    tips: [
      { n: '01', title: 'Conserte antes de trocar.',          body: 'Bateria, tela e conector são as falhas mais comuns — quase todas têm conserto.' },
      { n: '02', title: 'Doe ou venda o que não usa.',         body: 'O celular antigo na gaveta tem mais valor circulando do que parado.' },
      { n: '03', title: 'Encontre um ecoponto certificado.',   body: 'Pilhas, baterias e eletrônicos precisam de descarte específico — nunca lixo comum.' },
      { n: '04', title: 'Compre refurbished.',                 body: 'Aparelhos recondicionados custam menos e geram metade do impacto de carbono.' },
    ],
  },
  embalagens: {
    emoji: '📦',
    label: 'Embalagens',
    sub: 'Reutilize antes de jogar fora',
    stats: [
      { n: '40%',  label: 'do plástico produzido é descartável',  tone: 'warm'   },
      { n: '9%',   label: 'apenas é efetivamente reciclado',       tone: 'red'    },
      { n: '500a', label: 'tempo de decomposição do PET',          tone: 'indigo' },
    ],
    tips: [
      { n: '01', title: 'Leve sua sacola retornável.', body: 'Uma ecobag de tecido substitui em média 700 sacolas plásticas por ano.' },
      { n: '02', title: 'Reuse potes de vidro.',       body: 'Conservas viram porta-grãos, vasos, copos — vidro é eterno se cuidado.' },
      { n: '03', title: 'Prefira granel.',              body: 'Comprar a granel reduz embalagem e dá pra ajustar a quantidade exata.' },
      { n: '04', title: 'Separe para reciclagem.',     body: 'Lave rapidamente, deixe secar e separe por tipo: vidro, plástico, papel, metal.' },
    ],
  },
};

const TONE_CLASS = { warm: 'stat-tile--warm', red: 'stat-tile--red', indigo: 'stat-tile--indigo' };

let savedIds = new Set();
let readIds = new Set();
let currentTips = [];

function getSlug() {
  return new URLSearchParams(window.location.search).get('categoria') || 'roupas';
}

function showMsg(text) {
  const el = document.getElementById('msgSalvar');
  if (!el) return;
  el.textContent = text;
  clearTimeout(el._t);
  el._t = setTimeout(() => { el.textContent = ''; }, 3500);
}

function updateSavedCount() {
  const count = currentTips.filter(t => savedIds.has(t.id)).length;
  document.getElementById('catSavedCount').textContent =
    count + ' salva' + (count !== 1 ? 's' : '');
}

async function carregarSalvos() {
  if (!estaLogado()) return;
  try {
    const favs = await api.favoritos.listar();
    savedIds = new Set(favs.map(f => f.id));
  } catch { }
}

async function carregarLidos() {
  if (!estaLogado()) return;
  try {
    const ids = await api.progresso.lidas();
    readIds = new Set(ids);
  } catch { }
}

async function carregarDicasApi(slug) {
  const categoria_id = SLUG_TO_ID[slug];
  if (!categoria_id) return null;
  try {
    const dicas = await api.dicas.listar(categoria_id);
    if (!dicas?.length) return null;
    return dicas.map((d, i) => ({
      id: d.id,
      n: String(i + 1).padStart(2, '0'),
      title: d.titulo,
      body: d.descricao,
    }));
  } catch {
    return null;
  }
}

function renderStats(stats) {
  document.getElementById('catStats').innerHTML = stats.map((s, i) => `
    <div class="stat-tile ${TONE_CLASS[s.tone]} pop" style="animation-delay:${i * 80}ms">
      <div class="stat-tile-n">${s.n}</div>
      <div class="stat-tile-label">${s.label}</div>
    </div>
  `).join('');
}

function renderTips(tips) {
  const grid = document.getElementById('catTipsGrid');

  grid.innerHTML = tips.map((t, i) => {
    const saved = savedIds.has(t.id);
    const read  = readIds.has(t.id);
    return `
      <div class="cat-tip-card pop${read ? ' read' : ''}" style="animation-delay:${i * 60}ms">
        <div class="tip-number">${escHtml(t.n)}</div>
        <div class="tip-body">
          <div class="tip-title">${escHtml(t.title)}</div>
          <div class="tip-desc">${escHtml(t.body)}</div>
        </div>
        <button class="tip-save${saved ? ' saved' : ''}" aria-label="${saved ? 'Dica salva' : 'Salvar dica'}" title="${saved ? 'Salvo' : 'Salvar dica'}">
          <span aria-hidden="true">${saved ? '★' : '☆'}</span>
        </button>
      </div>`;
  }).join('');

  grid.querySelectorAll('.cat-tip-card').forEach((card, i) => {
    const t   = currentTips[i];
    const btn = card.querySelector('.tip-save');

    card.querySelector('.tip-body').addEventListener('click', () => {
      if (!t?.id || !estaLogado() || readIds.has(t.id)) return;
      readIds.add(t.id);
      card.classList.add('read');
      api.progresso.registrarLeitura(t.id).catch(() => {});
    });

    btn.addEventListener('click', async () => {
      if (!estaLogado()) { showMsg('⚠ Faça login para salvar dicas nos favoritos.'); return; }
      if (!t.id)         { showMsg('⚠ Esta dica não pode ser salva.'); return; }

      const isSaved = savedIds.has(t.id);
      btn.disabled = true;

      const aplicarSalvo = salvo => {
        btn.classList.toggle('saved', salvo);
        btn.querySelector('span').textContent = salvo ? '★' : '☆';
        btn.setAttribute('aria-label', salvo ? 'Dica salva' : 'Salvar dica');
        btn.title = salvo ? 'Salvo' : 'Salvar dica';
        salvo ? savedIds.add(t.id) : savedIds.delete(t.id);
        updateSavedCount();
      };

      try {
        if (isSaved) { await api.favoritos.remover(t.id); }
        else         { await api.favoritos.adicionar(t.id); }
        aplicarSalvo(!isSaved);
      } catch (err) {
        if (err.message.includes('409')) aplicarSalvo(true);
      } finally {
        btn.disabled = false;
      }
    });
  });

  updateSavedCount();
}

async function renderPage(slug) {
  const data = CATEGORIA_DATA[slug] || CATEGORIA_DATA.roupas;

  document.getElementById('catBannerIcon').textContent = data.emoji;
  document.getElementById('catBannerTitle').textContent = data.label;
  document.getElementById('catBannerSub').textContent = data.sub;

  const banner = document.getElementById('catBanner');
  banner.classList.remove('pop');
  void banner.offsetWidth;
  banner.classList.add('pop');

  document.querySelectorAll('.chip').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.slug === slug);
  });

  renderStats(data.stats);

  const apiTips = await carregarDicasApi(slug);
  currentTips = apiTips?.length
    ? apiTips
    : data.tips.map(t => ({ id: 0, n: t.n, title: t.title, body: t.body }));

  renderTips(currentTips);

  if (estaLogado()) {
    const categoria_id = SLUG_TO_ID[slug];
    if (categoria_id) api.progresso.registrarCategoria(categoria_id).catch(() => {});
  }
}

document.addEventListener('DOMContentLoaded', async () => {
  if (estaLogado()) {
    document.getElementById('tipsHint').classList.remove('hidden');
  }
  await Promise.all([carregarSalvos(), carregarLidos()]);
  await renderPage(getSlug());

  document.querySelectorAll('.chip').forEach(btn => {
    btn.addEventListener('click', async () => {
      const newSlug = btn.dataset.slug;
      const url = new URL(window.location.href);
      url.searchParams.set('categoria', newSlug);
      window.history.pushState({}, '', url);
      await renderPage(newSlug);
    });
  });
});
