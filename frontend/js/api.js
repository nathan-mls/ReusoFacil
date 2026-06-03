function escHtml(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

const DICAS_STATIC = [
  { id: 1,  categoria_id: 1, categoria: 'Roupas',      titulo: 'Regra dos 30 usos',        descricao: 'Antes de comprar, pergunte: vou usar isso mais de 30 vezes?',                              tempo_leitura: null, emoji: '👕', destaque: 0 },
  { id: 2,  categoria_id: 1, categoria: 'Roupas',      titulo: 'Doe antes de descartar',   descricao: 'Doe roupas em bom estado para brechós antes de jogar fora.',                               tempo_leitura: null, emoji: '🎁', destaque: 0 },
  { id: 3,  categoria_id: 1, categoria: 'Roupas',      titulo: 'Reutilize camisetas',      descricao: 'Transforme camisetas velhas em panos de limpeza ou bolsas.',                               tempo_leitura: null, emoji: '✂️',  destaque: 0 },
  { id: 4,  categoria_id: 1, categoria: 'Roupas',      titulo: 'Pontos de coleta',         descricao: 'Pesquise pontos de coleta de roupas na sua cidade.',                                       tempo_leitura: null, emoji: '📍', destaque: 0 },
  { id: 5,  categoria_id: 2, categoria: 'Alimentos',   titulo: 'Planeje as refeições',     descricao: 'Planeje a semana antes de comprar — evita desperdício.',                                   tempo_leitura: null, emoji: '🗒️',  destaque: 0 },
  { id: 6,  categoria_id: 2, categoria: 'Alimentos',   titulo: 'Use cascas e talos',       descricao: 'Cascas e talos de legumes servem para caldos nutritivos.',                                  tempo_leitura: null, emoji: '🥗', destaque: 0 },
  { id: 7,  categoria_id: 2, categoria: 'Alimentos',   titulo: 'Congele frutas maduras',   descricao: 'Congele frutas antes que estraguem para usar em vitaminas.',                               tempo_leitura: null, emoji: '🍌', destaque: 0 },
  { id: 8,  categoria_id: 2, categoria: 'Alimentos',   titulo: 'Faça compostagem',         descricao: 'Restos orgânicos viram adubo para suas plantas.',                                          tempo_leitura: null, emoji: '🌱', destaque: 0 },
  { id: 9,  categoria_id: 3, categoria: 'Eletrônicos', titulo: 'Conserte antes de trocar', descricao: 'Veja se o eletrônico pode ser consertado antes de comprar novo.',                          tempo_leitura: null, emoji: '🔧', destaque: 0 },
  { id: 10, categoria_id: 3, categoria: 'Eletrônicos', titulo: 'Descarte correto',         descricao: 'Nunca jogue pilha ou bateria no lixo comum.',                                              tempo_leitura: null, emoji: '🔋', destaque: 0 },
  { id: 11, categoria_id: 3, categoria: 'Eletrônicos', titulo: 'Doe eletrônicos usados',   descricao: 'Eletrônicos em bom estado podem ser doados para escolas.',                                 tempo_leitura: null, emoji: '🖥️',  destaque: 0 },
  { id: 12, categoria_id: 3, categoria: 'Eletrônicos', titulo: 'Lojas devem receber',      descricao: 'Redes de varejo são obrigadas por lei a receber eletrônicos velhos.',                      tempo_leitura: null, emoji: '🏪', destaque: 0 },
  { id: 13, categoria_id: 4, categoria: 'Embalagens',  titulo: 'Potes de vidro',           descricao: 'Use potes de vidro de conservas como porta-mantimentos.',                                  tempo_leitura: null, emoji: '🫙', destaque: 0 },
  { id: 14, categoria_id: 4, categoria: 'Embalagens',  titulo: 'Sacolas reutilizáveis',    descricao: 'Substitua sacolinhas plásticas por sacolas reutilizáveis.',                                tempo_leitura: null, emoji: '🛍️',  destaque: 0 },
  { id: 15, categoria_id: 4, categoria: 'Embalagens',  titulo: 'Caixas de papelão',        descricao: 'Caixas de papelão podem virar organizadores ou brinquedos.',                               tempo_leitura: null, emoji: '📦', destaque: 0 },
  { id: 16, categoria_id: 4, categoria: 'Embalagens',  titulo: 'Prefira refil',            descricao: 'Prefira produtos com embalagem menor ou refil.',                                           tempo_leitura: null, emoji: '♻️',  destaque: 0 },
  { id: 17, categoria_id: 7, categoria: 'Cidades',     titulo: 'Por que reciclar importa para sua cidade?',   descricao: 'Reciclar reduz o volume em aterros sanitários, gera renda para cooperativas e melhora a saúde urbana. Cidades que investem em coleta seletiva reduzem em até 30% os gastos com tratamento de resíduos e aumentam a qualidade do ar para seus moradores.',                                                                                                                                       tempo_leitura: '5 min', emoji: '🌆', destaque: 1 },
  { id: 18, categoria_id: 6, categoria: 'Consumo',     titulo: 'O que acontece com o lixo eletrônico?',      descricao: 'Componentes valiosos como ouro, cobre e lítio viram matéria-prima quando descartados nos pontos certos. Apenas 20% do lixo eletrônico mundial é reciclado formalmente — o restante vai para aterros onde libera metais pesados no solo e na água.',                                                                                                                                            tempo_leitura: '4 min', emoji: '💻', destaque: 0 },
  { id: 19, categoria_id: 7, categoria: 'Cidades',     titulo: 'Cidades mais sustentáveis do Brasil',        descricao: 'Curitiba, Florianópolis e Joinville lideram índices de coleta seletiva e mobilidade sustentável. Essas cidades investiram em infraestrutura verde, ciclovias e programas de educação ambiental que transformaram hábitos da população ao longo de décadas.',                                                                                                                                   tempo_leitura: '6 min', emoji: '🌳', destaque: 0 },
  { id: 20, categoria_id: 6, categoria: 'Consumo',     titulo: 'Embalagens: o problema invisível',           descricao: 'A maior parte do plástico do oceano vem de embalagens descartáveis de uso único. Optar por produtos com embalagem reciclável ou refil pode reduzir em até 70% o volume de resíduos gerados por um domicílio ao longo de um ano.',                                                                                                                                                            tempo_leitura: '3 min', emoji: '📦', destaque: 0 },
  { id: 21, categoria_id: 5, categoria: 'Reciclagem',  titulo: 'Como começar uma composteira em casa',       descricao: 'Compostagem doméstica: o que pode entrar (frutas, legumes, borra de café), o que não pode (carnes, laticínios, gorduras) e como evitar mau cheiro mantendo a umidade correta. Com um balde simples, você transforma resíduo orgânico em adubo em 30 dias.',                                                                                                                                  tempo_leitura: '7 min', emoji: '🪱', destaque: 0 },
  { id: 22, categoria_id: 6, categoria: 'Consumo',     titulo: 'Moda circular: o que é e como participar',  descricao: 'Aluguel, troca e brechó: maneiras de renovar o guarda-roupa sem produzir uma peça nova. A indústria da moda é responsável por 10% das emissões globais de CO₂ — escolher peças de segunda mão ou participar de eventos de troca pode fazer diferença real.',                                                                                                                                 tempo_leitura: '5 min', emoji: '👗', destaque: 0 },
  { id: 23, categoria_id: 5, categoria: 'Reciclagem',  titulo: 'Como os símbolos de reciclagem funcionam',  descricao: 'Os números dentro do triângulo de reciclagem identificam o tipo de plástico: PET (1), PEAD (2), PVC (3), entre outros. Conhecer esses códigos ajuda a separar o lixo corretamente e aumenta as chances de o material ser reaproveitado na sua cidade.',                                                                                                                                      tempo_leitura: '4 min', emoji: '♻️', destaque: 0 },
  { id: 24, categoria_id: 7, categoria: 'Cidades',     titulo: 'Coleta seletiva: como funciona na prática', descricao: 'A coleta seletiva separa recicláveis (papel, plástico, metal e vidro) do lixo orgânico antes do caminhão coletar. Municípios com alta adesão reduzem em até 40% o volume enviado a aterros e geram empregos nas cooperativas de triagem.',                                                                                                                                                    tempo_leitura: '5 min', emoji: '🗑️', destaque: 0 },
];

function _userId() {
  const u = typeof obterUsuario === 'function' ? obterUsuario() : null;
  return u ? u.id : 'anon';
}

function _favKey()  { return 'rf_favorites_' + _userId(); }
function _progKey() { return 'rf_progress_'  + _userId(); }
function _actKey()  { return 'rf_activity_'  + _userId(); }

function _getFavs() {
  return JSON.parse(localStorage.getItem(_favKey()) || '[]');
}
function _setFavs(arr) {
  localStorage.setItem(_favKey(), JSON.stringify(arr));
}

function _getProgress() {
  const defaults = { pontos: 0, dicas_lidas_ids: [], cats_exploradas_ids: [] };
  return Object.assign(defaults, JSON.parse(localStorage.getItem(_progKey()) || '{}'));
}
function _setProgress(p) {
  localStorage.setItem(_progKey(), JSON.stringify(p));
}

function _getActivity() {
  return JSON.parse(localStorage.getItem(_actKey()) || '[]');
}
function _setActivity(arr) {
  localStorage.setItem(_actKey(), JSON.stringify(arr));
}

const api = {
  dicas: {
    listar: function (categoria_id) {
      var result = categoria_id
        ? DICAS_STATIC.filter(function (d) { return d.categoria_id === Number(categoria_id); })
        : DICAS_STATIC;
      return Promise.resolve(result);
    },
    buscar: function (id) {
      var d = DICAS_STATIC.find(function (d) { return d.id === Number(id); });
      return d ? Promise.resolve(d) : Promise.reject(new Error('Não encontrado'));
    },
  },

  favoritos: {
    listar: function () {
      return Promise.resolve(_getFavs());
    },
    adicionar: function (dica_id) {
      var favs = _getFavs();
      if (favs.some(function (f) { return f.id === dica_id; })) {
        return Promise.reject(new Error('Erro 409'));
      }
      var dica = DICAS_STATIC.find(function (d) { return d.id === dica_id; });
      if (!dica) return Promise.reject(new Error('Dica não encontrada'));
      _setFavs(favs.concat([{
        id: dica.id,
        titulo: dica.titulo,
        descricao: dica.descricao,
        categoria: dica.categoria,
        salvo_em: new Date().toISOString(),
      }]));
      var act = _getActivity();
      act.unshift({ tipo: 'favorito', titulo: dica.titulo, categoria: dica.categoria, at: new Date().toISOString() });
      _setActivity(act.slice(0, 20));
      return Promise.resolve({ ok: true });
    },
    remover: function (dica_id) {
      _setFavs(_getFavs().filter(function (f) { return f.id !== dica_id; }));
      return Promise.resolve({ ok: true });
    },
  },

  progresso: {
    buscar: function () {
      var p = _getProgress();
      return Promise.resolve({
        pontos: p.pontos,
        dicas_lidas: p.dicas_lidas_ids.length,
        cats_exploradas: p.cats_exploradas_ids.length,
        favoritos: _getFavs().length,
        total_dicas: 16,
        categorias_ids: p.cats_exploradas_ids,
      });
    },
    registrarLeitura: function (dica_id) {
      var p = _getProgress();
      if (!p.dicas_lidas_ids.includes(dica_id)) {
        p.dicas_lidas_ids.push(dica_id);
        p.pontos += 20;
        _setProgress(p);
        var dica = DICAS_STATIC.find(function (d) { return d.id === dica_id; });
        if (dica) {
          var act = _getActivity();
          act.unshift({ tipo: 'leitura', titulo: dica.titulo, categoria: dica.categoria, at: new Date().toISOString() });
          _setActivity(act.slice(0, 20));
        }
      }
      return Promise.resolve({ ok: true });
    },
    registrarCategoria: function (categoria_id) {
      var p = _getProgress();
      var id = Number(categoria_id);
      if (!p.cats_exploradas_ids.includes(id)) {
        p.cats_exploradas_ids.push(id);
        _setProgress(p);
      }
      return Promise.resolve({ ok: true });
    },
    lidas: function () {
      return Promise.resolve(_getProgress().dicas_lidas_ids);
    },
    atividade: function () {
      return Promise.resolve(_getActivity());
    },
  },
};
