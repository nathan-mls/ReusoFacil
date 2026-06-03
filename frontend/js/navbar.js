const LOGOUT_ICON = `<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>`;

function getInitials(nome) {
    const partes = nome.trim().split(/\s+/);
    if (partes.length === 1) return partes[0].substring(0, 2).toUpperCase();
    return (partes[0][0] + partes[partes.length - 1][0]).toUpperCase();
}

function getFirstName(nome) {
    return nome.trim().split(/\s+/)[0];
}

function handleLogout() {
    encerrarSessao();
    window.location.reload();
}

function renderUserPill(usuario) {
    const pill = document.createElement('div');
    pill.className = 'user-pill';
    pill.innerHTML = `
    <div class="user-avatar">${getInitials(usuario.nome)}</div>
    <span class="user-name">${getFirstName(usuario.nome)}</span>
    <button class="user-logout" title="Sair da conta" id="btnLogout">${LOGOUT_ICON}</button>
  `;
    pill.querySelector('#btnLogout').addEventListener('click', handleLogout);
    return pill;
}

function renderMobileUser(usuario) {
    const li = document.createElement('li');
    li.innerHTML = `
    <div class="mobile-user">
      <div class="mobile-user-info">
        <div class="user-avatar">${getInitials(usuario.nome)}</div>
        <span class="mobile-user-name">${getFirstName(usuario.nome)}</span>
      </div>
      <button class="mobile-logout" id="btnMobileLogout" title="Sair da conta">
        ${LOGOUT_ICON} Sair
      </button>
    </div>
  `;
    li.querySelector('#btnMobileLogout').addEventListener('click', handleLogout);
    return li;
}

function setupNavbarUsuario(usuario) {
    const navActions = document.querySelector('.navbar-actions');
    if (navActions) {
        navActions.innerHTML = '';
        navActions.appendChild(renderUserPill(usuario));
    }

    const mobileEntrar = document.querySelector('.navbar-mobile-menu .mobile-entrar')?.closest('li');
    if (mobileEntrar) {
        mobileEntrar.replaceWith(renderMobileUser(usuario));
    }
}

function setupHamburger() {
    const btn = document.getElementById('btnHamburger');
    const menu = document.getElementById('mobileMenu');
    if (!btn || !menu) return;

    btn.addEventListener('click', () => {
        const isOpen = menu.classList.toggle('open');
        btn.classList.toggle('open', isOpen);
        btn.setAttribute('aria-label', isOpen ? 'Fechar menu' : 'Abrir menu');
        btn.setAttribute('aria-expanded', String(isOpen));
    });

    menu.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', () => {
            menu.classList.remove('open');
            btn.classList.remove('open');
        });
    });
}

document.addEventListener('DOMContentLoaded', () => {
    if (estaLogado()) {
        const usuario = obterUsuario();
        if (usuario) setupNavbarUsuario(usuario);
    }

    setupHamburger();
});
