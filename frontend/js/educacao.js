function escHtml(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

let ARTICLES = [];
let currentFilter = 'Todos';
let currentArticle = null;
const savedArticles = new Set();

function mostrarMsg(el, texto, ms = 3500) {
  el.textContent = texto;
  clearTimeout(el._t);
  el._t = setTimeout(() => { el.textContent = ''; }, ms);
}

function marcarComoSalvo(btn) {
  savedArticles.add(currentArticle.title);
  btn.textContent = '★ Já nos favoritos';
}

async function carregarDicas() {
  try {
    const dicas = await api.dicas.listar();
    const artigos = dicas?.filter(d => d.tempo_leitura);
    if (!artigos?.length) return;
    ARTICLES = artigos.map(d => ({
      id: d.id,
      title: d.titulo,
      cat: d.categoria,
      read: d.tempo_leitura,
      emoji: d.emoji || '📄',
      body: d.descricao || '',
      featured: !!d.destaque,
    }));
  } catch { }
}

async function carregarFavoritos() {
  if (!estaLogado()) return;
  try {
    const favs = await api.favoritos.listar();
    favs.forEach(f => savedArticles.add(f.titulo));
  } catch { }
}

function renderArticles() {
  const listaEl = document.getElementById('listaArtigos');
  const cardsMaisEl = document.getElementById('cardsMais');

  const list = currentFilter === 'Todos'
    ? ARTICLES
    : ARTICLES.filter(a => a.cat === currentFilter);

  const nonFeatured = list.filter(a => !a.featured);
  const listaArticles = nonFeatured.slice(0, 4);
  const listaTitles = new Set(listaArticles.map(a => a.title));
  const featured = ARTICLES.find(a => a.featured);
  if (featured) {
    listaTitles.add(featured.title);
    document.querySelector('#cardDestaque h2').textContent = featured.title;
    document.querySelector('#cardDestaque .meta').textContent = `${featured.read} de leitura`;
  }
  const maisArticles = list.filter(a => !listaTitles.has(a.title)).slice(0, 3);

  listaEl.innerHTML = listaArticles.map(a => `
    <button class="item-artigo" data-id="${a.id}" data-title="${escHtml(a.title)}" title="Ler: ${escHtml(a.title)}">
      <div class="item-icon" aria-hidden="true" title="${escHtml(a.cat)}">${escHtml(a.emoji)}</div>
      <div class="item-info">
        <div class="item-meta">${escHtml(a.cat)} <span>· ${escHtml(a.read)}</span></div>
        <div class="item-titulo">${escHtml(a.title)}</div>
      </div>
      <span class="item-seta" aria-hidden="true">→</span>
    </button>
  `).join('');

  cardsMaisEl.innerHTML = maisArticles.map(a => `
    <button class="card-mais" data-id="${a.id}" data-title="${escHtml(a.title)}" title="Ler: ${escHtml(a.title)}">
      <div class="card-mais-img" aria-hidden="true" title="${escHtml(a.cat)}">
        <div class="card-mais-img-badge">${escHtml(a.emoji)} ${escHtml(a.cat).toUpperCase()}</div>
      </div>
      <div class="card-mais-body">
        <div class="card-mais-meta">${escHtml(a.cat)} · ${escHtml(a.read)}</div>
        <div class="card-mais-titulo">${escHtml(a.title)}</div>
      </div>
    </button>
  `).join('');
}

function openArticle(article) {
  currentArticle = article;
  document.getElementById('readerCat').textContent = `${article.cat.toUpperCase()} · ${article.read}`;
  document.getElementById('readerTitle').textContent = article.title;
  document.getElementById('readerEmoji').textContent = article.emoji;
  document.getElementById('readerBody').textContent = article.body;

  const btnSalvar = document.getElementById('btnSalvar');
  const jaSalvo = savedArticles.has(article.title);
  btnSalvar.textContent = jaSalvo ? '★ Já nos favoritos' : '★ Salvar artigo';
  btnSalvar.disabled = jaSalvo;

  document.getElementById('listagem').classList.add('hidden');
  document.getElementById('readerView').classList.add('visible');
  window.scrollTo({ top: 0, behavior: 'smooth' });

  if (estaLogado() && article.id) {
    api.progresso.registrarLeitura(article.id).catch(() => {});
  }
}

function closeArticle() {
  currentArticle = null;
  document.getElementById('readerView').classList.remove('visible');
  document.getElementById('listagem').classList.remove('hidden');
}

async function handleCompartilhar() {
  if (!currentArticle) return;
  const btn = document.querySelector('.btn-compartilhar');
  const url = currentArticle.id
    ? `${location.origin}${location.pathname}?artigo=${currentArticle.id}`
    : `${location.origin}${location.pathname}`;

  const copiar = () => {
    try {
      navigator.clipboard.writeText(url);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = url;
      ta.style.cssText = 'position:fixed;opacity:0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    const original = btn.textContent;
    btn.textContent = '✓ Link copiado!';
    setTimeout(() => { btn.textContent = original; }, 2500);
  };

  if (navigator.maxTouchPoints > 0 && navigator.share) {
    try {
      await navigator.share({
        title: currentArticle.title,
        text: `Confira este artigo no ReusoFácil: ${currentArticle.title}`,
        url,
      });
    } catch { copiar(); }
  } else {
    copiar();
  }
}

async function handleSalvar() {
  if (!currentArticle) return;
  const msg = document.getElementById('msgLogin');
  const btn = document.getElementById('btnSalvar');

  if (!estaLogado()) {
    mostrarMsg(msg, '⚠ Faça login para salvar artigos nos favoritos.');
    return;
  }
  if (!currentArticle.id) {
    mostrarMsg(msg, '⚠ Este artigo não pode ser salvo.', 4000);
    return;
  }

  btn.disabled = true;
  try {
    await api.favoritos.adicionar(currentArticle.id);
    marcarComoSalvo(btn);
  } catch (err) {
    if (err.message.includes('409')) {
      marcarComoSalvo(btn);
    } else {
      mostrarMsg(msg, '⚠ Erro ao salvar. Tente novamente.');
      btn.textContent = '★ Salvar artigo';
      btn.disabled = false;
    }
  }
}

document.addEventListener('DOMContentLoaded', async () => {
  await carregarDicas();
  await carregarFavoritos();
  renderArticles();

  const artigoId = new URLSearchParams(location.search).get('artigo');
  if (artigoId) {
    const article = ARTICLES.find(a => String(a.id) === artigoId);
    if (article) openArticle(article);
  }

  const abrirPorEl = el => {
    const article = ARTICLES.find(a => String(a.id) === el.dataset.id && a.title === el.dataset.title);
    if (article) openArticle(article);
  };

  document.getElementById('listaArtigos').addEventListener('click', e => {
    const el = e.target.closest('[data-id]');
    if (el) abrirPorEl(el);
  });
  document.getElementById('cardsMais').addEventListener('click', e => {
    const el = e.target.closest('[data-id]');
    if (el) abrirPorEl(el);
  });

  document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      currentFilter = btn.dataset.filter;
      renderArticles();
    });
  });

  document.getElementById('cardDestaque').addEventListener('click', () => {
    const featured = ARTICLES.find(a => a.featured) ?? ARTICLES[0];
    if (featured) openArticle(featured);
  });

  document.getElementById('btnVoltar').addEventListener('click', closeArticle);
  document.querySelector('.btn-compartilhar').addEventListener('click', handleCompartilhar);
  document.getElementById('btnSalvar').addEventListener('click', handleSalvar);
});
