function escHtml(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

/* ---- Dados estáticos (fallback sem API) ---- */
const ARTICLES_DEFAULT = [
  {
    id: 0, title: 'Por que reciclar importa para sua cidade?', cat: 'Cidades', read: '5 min', emoji: '🌆', featured: true,
    body: 'Reciclar reduz o volume em aterros sanitários, gera renda para cooperativas e melhora a saúde urbana. Cidades que investem em coleta seletiva reduzem em até 30% os gastos com tratamento de resíduos e aumentam a qualidade do ar para seus moradores.'
  },
  {
    id: 0, title: 'O que acontece com o lixo eletrônico?', cat: 'Consumo', read: '4 min', emoji: '💻', featured: false,
    body: 'Componentes valiosos como ouro, cobre e lítio viram matéria-prima quando descartados nos pontos certos. Apenas 20% do lixo eletrônico mundial é reciclado formalmente — o restante vai para aterros onde libera metais pesados no solo e na água.'
  },
  {
    id: 0, title: 'Cidades mais sustentáveis do Brasil', cat: 'Cidades', read: '6 min', emoji: '🌳', featured: false,
    body: 'Curitiba, Florianópolis e Joinville lideram índices de coleta seletiva e mobilidade sustentável. Essas cidades investiram em infraestrutura verde, ciclovias e programas de educação ambiental que transformaram hábitos da população ao longo de décadas.'
  },
  {
    id: 0, title: 'Embalagens: o problema invisível', cat: 'Consumo', read: '3 min', emoji: '📦', featured: false,
    body: 'A maior parte do plástico do oceano vem de embalagens descartáveis de uso único. Optar por produtos com embalagem reciclável ou refil pode reduzir em até 70% o volume de resíduos gerados por um domicílio ao longo de um ano.'
  },
  {
    id: 0, title: 'Como começar uma composteira em casa', cat: 'Reciclagem', read: '7 min', emoji: '🪱', featured: false,
    body: 'Compostagem doméstica: o que pode entrar (frutas, legumes, borra de café), o que não pode (carnes, laticínios, gorduras) e como evitar mau cheiro mantendo a umidade correta.'
  },
  {
    id: 0, title: 'Moda circular: o que é e como participar', cat: 'Consumo', read: '5 min', emoji: '👗', featured: false,
    body: 'Aluguel, troca e brechó: maneiras de renovar o guarda-roupa sem produzir uma peça nova. A indústria da moda é responsável por 10% das emissões globais de CO₂.'
  },
  {
    id: 0, title: 'Como os símbolos de reciclagem funcionam', cat: 'Reciclagem', read: '4 min', emoji: '♻️', featured: false,
    body: 'Os números dentro do triângulo de reciclagem identificam o tipo de plástico: PET (1), PEAD (2), PVC (3), entre outros. Conhecer esses códigos ajuda a separar o lixo corretamente e aumenta as chances de o material ser reaproveitado na sua cidade.'
  },
  {
    id: 0, title: 'Coleta seletiva: como funciona na prática', cat: 'Cidades', read: '5 min', emoji: '🗑️', featured: false,
    body: 'A coleta seletiva separa recicláveis (papel, plástico, metal e vidro) do lixo orgânico antes do caminhão coletar. Municípios com alta adesão reduzem em até 40% o volume enviado a aterros e geram empregos nas cooperativas de triagem.'
  },
];

/* ---- Estado ---- */
let ARTICLES = [...ARTICLES_DEFAULT];
let currentFilter = 'Todos';
let currentArticle = null;
const savedArticles = new Set();

/* ---- Helpers ---- */
function mostrarMsg(el, texto, ms = 3500) {
  el.textContent = texto;
  clearTimeout(el._t);
  el._t = setTimeout(() => { el.textContent = ''; }, ms);
}

function marcarComoSalvo(btn) {
  savedArticles.add(currentArticle.title);
  btn.textContent = '★ Já nos favoritos';
}

/* ---- Carrega artigos da API ---- */
async function carregarDicas() {
  try {
    const dicas = await api.dicas.listar();
    if (!dicas?.length) return;
    const artigos = dicas.filter(d => d.tempo_leitura);
    if (!artigos.length) return;
    ARTICLES = artigos.map(d => ({
      id: d.id,
      title: d.titulo,
      cat: d.categoria,
      read: d.tempo_leitura,
      emoji: d.emoji || '📄',
      body: d.descricao || '',
      featured: !!d.destaque,
    }));
  } catch { /* mantém ARTICLES_DEFAULT */ }
}

/* ---- Carrega favoritos já salvos ---- */
async function carregarFavoritos() {
  if (!estaLogado()) return;
  try {
    const favs = await api.favoritos.listar();
    favs.forEach(f => savedArticles.add(f.titulo));
  } catch { /* ignora se API offline */ }
}

/* ---- Render ---- */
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

function abrirArtigoPorEl(el) {
  const article = ARTICLES.find(a =>
    String(a.id) === el.dataset.id && a.title === el.dataset.title
  );
  if (article) openArticle(article);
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
    api.progresso.registrarLeitura(article.id).catch(() => { });
  }
}

function closeArticle() {
  currentArticle = null;
  document.getElementById('readerView').classList.remove('visible');
  document.getElementById('listagem').classList.remove('hidden');
}

/* ---- Init ---- */
document.addEventListener('DOMContentLoaded', async () => {
  await carregarDicas();
  await carregarFavoritos();
  renderArticles();

  // Abre artigo direto se vier da URL ?artigo=ID
  const artigoId = new URLSearchParams(location.search).get('artigo');
  if (artigoId) {
    const article = ARTICLES.find(a => String(a.id) === artigoId);
    if (article) openArticle(article);
  }

  // Delegação de eventos para os cards de artigo
  document.getElementById('listaArtigos').addEventListener('click', e => {
    const el = e.target.closest('[data-id]');
    if (el) abrirArtigoPorEl(el);
  });
  document.getElementById('cardsMais').addEventListener('click', e => {
    const el = e.target.closest('[data-id]');
    if (el) abrirArtigoPorEl(el);
  });

  // Filtros
  document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      currentFilter = btn.dataset.filter;
      renderArticles();
    });
  });

  // Card destaque
  document.getElementById('cardDestaque').addEventListener('click', () => {
    const featured = ARTICLES.find(a => a.featured) ?? ARTICLES[0];
    if (featured) openArticle(featured);
  });

  // Voltar
  document.getElementById('btnVoltar').addEventListener('click', closeArticle);

  // Compartilhar
  document.querySelector('.btn-compartilhar').addEventListener('click', async () => {
    if (!currentArticle) return;
    const btn = document.querySelector('.btn-compartilhar');
    const url = currentArticle.id
      ? `${location.origin}${location.pathname}?artigo=${currentArticle.id}`
      : `${location.origin}${location.pathname}`;
    const shareData = {
      title: currentArticle.title,
      text: `Confira este artigo no ReusoFácil: ${currentArticle.title}`,
      url,
    };

    const copiar = () => {
      try {
        navigator.clipboard.writeText(url);
      } catch {
        const ta = document.createElement('textarea');
        ta.value = url;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
      }
      const original = btn.textContent;
      btn.textContent = '✓ Link copiado!';
      setTimeout(() => { btn.textContent = original; }, 2500);
    };

    const isMobile = navigator.maxTouchPoints > 0;
    if (isMobile && navigator.share) {
      try { await navigator.share(shareData); } catch { copiar(); }
    } else {
      copiar();
    }
  });

  // Salvar artigo
  document.getElementById('btnSalvar').addEventListener('click', async () => {
    if (!currentArticle) return;
    const msg = document.getElementById('msgLogin');
    const btn = document.getElementById('btnSalvar');

    if (!estaLogado()) {
      mostrarMsg(msg, '⚠ Faça login para salvar artigos nos favoritos.');
      return;
    }
    if (!currentArticle.id) {
      mostrarMsg(msg, '⚠ Este artigo não está disponível para salvar. O servidor pode estar offline.', 4000);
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
  });
});
