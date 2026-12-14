/**
 * Nível 3 — Interface Moderna de Login do SIGAA (Shadow DOM).
 * Sincroniza os campos user.login e user.senha e submete o loginForm original.
 */
import { triggerClick } from '@/src/core/jsf-bridge';
import { normalizeSpace } from '@/src/recon/util';
import { escHtml, ICONS, SHADOW_BASE_CSS, UFC_LOGO_SVG } from '@/src/ui/design-tokens';

const LOGIN_CSS = /* css */ `
  ${SHADOW_BASE_CSS}

  .login-page {
    min-height: 100vh;
    background: var(--bg-app);
    display: flex;
    flex-direction: column;
    justify-content: space-between;
  }

  .login-center {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 2rem 1.25rem 64px;
  }

  .login-card {
    width: 100%;
    max-width: 430px;
    background: var(--bg-surface);
    border: 1px solid var(--border-subtle);
    border-radius: var(--radius-lg);
    padding: 2rem;
    box-shadow: none;
  }

  .login-header {
    text-align: center;
    margin-bottom: 1.5rem;
  }

  .login-header .brand-logo.brand-logo-full {
    margin: 0 auto var(--s-3);
    height: 36px;
  }

  .login-header .brand-logo.brand-logo-full svg {
    height: 36px;
    width: auto;
  }

  .login-header h2 {
    margin: 0;
    font-family: var(--font-display);
    font-size: var(--fs-xl);
    font-weight: 600;
    letter-spacing: -0.02em;
  }

  .alert-error {
    display: flex;
    align-items: center;
    gap: 0.55rem;
    background: var(--danger-container);
    border: 1px solid var(--danger);
    color: var(--danger);
    padding: 0.65rem 0.85rem;
    border-radius: var(--radius-sm);
    font-size: 0.82rem;
    margin-bottom: 1rem;
  }

  .field {
    margin-bottom: 1rem;
  }

  .field label {
    display: block;
    font-size: 0.82rem;
    font-weight: 600;
    color: var(--text-secondary);
    margin-bottom: 0.35rem;
  }

  .field input {
    width: 100%;
    min-height: 40px;
    padding: 0.65rem 0.85rem;
    border-radius: var(--radius-sm);
    border: 1px solid var(--border-field);
    background: var(--bg-field);
    color: var(--text-primary);
    font: inherit;
    font-size: 0.92rem;
    outline: none;
  }

  .field input:focus {
    border-color: var(--accent);
    box-shadow: 0 0 0 3px var(--accent-soft);
  }

  .help-links {
    display: flex;
    justify-content: space-between;
    gap: 0.5rem;
    flex-wrap: wrap;
    margin-top: 1.15rem;
    padding-top: 1rem;
    border-top: 1px solid var(--border);
    font-size: 0.78rem;
  }

  .help-links a {
    color: var(--link);
    text-decoration: none;
    font-weight: 500;
  }

  .help-links a:hover {
    text-decoration: underline;
  }

  .systems-bar {
    display: flex;
    justify-content: center;
    gap: 0.5rem;
    flex-wrap: wrap;
    margin-top: 1.25rem;
  }
`;

export function mountLoginUI(
  doc: Document,
  shadow: ShadowRoot,
  theme: 'dark' | 'light',
  onToggleTheme: () => void,
) {
  shadow.host.setAttribute('data-theme', theme);

  const origLoginInput = doc.querySelector<HTMLInputElement>('input[name="user.login"]');
  const origPassInput = doc.querySelector<HTMLInputElement>('input[name="user.senha"]');
  const origSubmit = doc.querySelector<HTMLElement>('form[name="loginForm"] input[type="submit"], form[action*="logar.do"] input[type="submit"]');
  const origForm = doc.querySelector<HTMLFormElement>('form[name="loginForm"], form[action*="logar.do"]');

  // Captura eventual mensagem de erro do SIGAA (ex: usuário/senha inválidos)
  const erroText = normalizeSpace(doc.querySelector('ul.erros, .erros, center font[color="red"]')?.textContent);

  shadow.innerHTML = `
    <style>${LOGIN_CSS}</style>
    <div class="login-page">
      <header class="topbar">
        <div class="brand">
          <div class="brand-logo brand-logo-full" aria-label="UFC">${UFC_LOGO_SVG}</div>
          <span class="brand-divider" aria-hidden="true"></span>
          <div>
            <h1 class="brand-title">SIGAA · Universidade Federal do Ceará</h1>
            <p class="brand-sub">Sistema Integrado de Gestão de Atividades Acadêmicas</p>
          </div>
        </div>
        <div class="topbar-right">
          <button type="button" class="btn btn-icon" id="btn-theme" title="Alternar tema claro/escuro">
            ${theme === 'dark' ? ICONS.sun : ICONS.moon}
          </button>
        </div>
      </header>

      <main class="login-center">
        <div style="width:100%;max-width:430px;">
          <section class="login-card">
            <div class="login-header">
              <div class="brand-logo brand-logo-full" aria-label="UFC">${UFC_LOGO_SVG}</div>
              <h2>Entrar no Sistema</h2>
            </div>

            ${erroText ? `<div class="alert-error">${ICONS.alertTriangle}<span>${escHtml(erroText)}</span></div>` : ''}

            <form id="modern-login-form">
              <div class="field">
                <label for="m-login">Usuário</label>
                <input
                  type="text"
                  id="m-login"
                  name="username"
                  autocomplete="username"
                  value="${escHtml(origLoginInput?.value ?? '')}"
                  placeholder="Digite seu usuário do SIGAA"
                  required
                />
              </div>

              <div class="field">
                <label for="m-pass">Senha</label>
                <input
                  type="password"
                  id="m-pass"
                  name="password"
                  autocomplete="current-password"
                  value="${escHtml(origPassInput?.value ?? '')}"
                  placeholder="••••••••"
                  required
                />
              </div>

              <button type="submit" class="btn btn-primary" style="width:100%;padding:0.7rem;font-size:0.92rem;margin-top:0.35rem;">
                Entrar no SIGAA
              </button>
            </form>

            <div class="help-links">
              <a href="/admin/public/recuperar_senha.jsf">Esqueceu a senha?</a>
              <a href="/admin/public/recuperar_login.jsf">Esqueceu o login?</a>
              <a href="/sigaa/public/cadastro/discente.jsf">Cadastrar Aluno</a>
            </div>
          </section>

          <div class="systems-bar">
            <a class="badge badge-accent" href="https://si3.ufc.br/sigaa/" style="text-decoration:none;">SIGAA</a>
            <a class="badge" href="http://www.si3.ufc.br/sipac/" style="text-decoration:none;">SIPAC</a>
            <a class="badge" href="http://www.si3.ufc.br/sigrh/" style="text-decoration:none;">SIGPRH</a>
            <a class="badge" href="http://www.si3.ufc.br/admin/" style="text-decoration:none;">SIGAdmin</a>
          </div>
        </div>
      </main>
    </div>
  `;

  shadow.getElementById('btn-theme')?.addEventListener('click', onToggleTheme);

  const mLogin = shadow.getElementById('m-login') as HTMLInputElement;
  const mPass = shadow.getElementById('m-pass') as HTMLInputElement;

  // Sincroniza caso o gerenciador de senhas do navegador preencha o form original após 100ms
  setTimeout(() => {
    if (origLoginInput?.value && !mLogin.value) mLogin.value = origLoginInput.value;
    if (origPassInput?.value && !mPass.value) mPass.value = origPassInput.value;
  }, 150);

  mLogin.addEventListener('input', () => {
    if (origLoginInput) origLoginInput.value = mLogin.value;
  });
  mPass.addEventListener('input', () => {
    if (origPassInput) origPassInput.value = mPass.value;
  });

  shadow.getElementById('modern-login-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    if (origLoginInput) origLoginInput.value = mLogin.value;
    if (origPassInput) origPassInput.value = mPass.value;
    if (origSubmit) {
      triggerClick(origSubmit, 'Autenticando...');
    } else if (origForm) {
      origForm.submit();
    }
  });
}
