const RF_USERS_KEY = 'rf_users';
const TOKEN_KEY    = 'token';
const USUARIO_KEY  = 'usuario';

function _getUsers() {
  return JSON.parse(localStorage.getItem(RF_USERS_KEY) || '[]');
}

function _generateId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2);
}

function cadastrar({ nome, email, senha }) {
  var users = _getUsers();
  if (users.some(function (u) { return u.email.toLowerCase() === email.toLowerCase(); })) {
    return Promise.resolve({ erro: 'E-mail já cadastrado. Use outro ou faça login.' });
  }
  var user = { id: _generateId(), nome: nome, email: email, senha: senha };
  users.push(user);
  localStorage.setItem(RF_USERS_KEY, JSON.stringify(users));
  return Promise.resolve({
    token: _generateId(),
    usuario: { id: user.id, nome: nome, email: email },
  });
}

function login({ email, senha }) {
  var user = _getUsers().find(function (u) {
    return u.email.toLowerCase() === email.toLowerCase() && u.senha === senha;
  });
  if (!user) {
    return Promise.resolve({ erro: 'E-mail ou senha incorretos.' });
  }
  return Promise.resolve({
    token: _generateId(),
    usuario: { id: user.id, nome: user.nome, email: user.email },
  });
}

function salvarSessao(token, usuario, lembrar) {
  if (lembrar === undefined) lembrar = true;
  var storage = lembrar ? localStorage : sessionStorage;
  storage.setItem(TOKEN_KEY, token);
  storage.setItem(USUARIO_KEY, JSON.stringify(usuario));
}

function _getStorage() {
  return localStorage.getItem(TOKEN_KEY) ? localStorage : sessionStorage;
}

function obterToken() {
  return _getStorage().getItem(TOKEN_KEY);
}

function obterUsuario() {
  try {
    var raw = _getStorage().getItem(USUARIO_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function encerrarSessao() {
  [localStorage, sessionStorage].forEach(function (s) {
    s.removeItem(TOKEN_KEY);
    s.removeItem(USUARIO_KEY);
  });
}

function estaLogado() {
  return !!(localStorage.getItem(TOKEN_KEY) || sessionStorage.getItem(TOKEN_KEY));
}
