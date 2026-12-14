/**
 * Nível 3 — Interface Moderna da Tela de Aviso Pós-Login (/sigaa/telaAvisoLogon.jsf).
 * Ex.: comunicados da Avaliação Institucional exibidos logo após a autenticação.
 * Mantém o formulário JSF original e o ViewState intactos para submissão via jsf-bridge.
 */
import { triggerClick } from '@/src/core/jsf-bridge';
import { normalizeSpace } from '@/src/recon/util';
import { escHtml, ICONS, SHADOW_BASE_CSS, UFC_LOGO_SVG } from '@/src/ui/design-tokens';

const AVISO_LOGON_CSS = /* css */ `
  ${SHADOW_BASE_CSS}

  .aviso-wrap {
    max-width: 820px;
    margin: 0 auto;
    padding: 2rem 1.5rem 64px;
    display: flex;
    flex-direction: column;
    gap: 1.25rem;
  }

  .notice-card {
    background: var(--bg-surface);
    border: 1px solid var(--border-subtle);
    border-radius: var(--radius-lg);
    padding: 1.5rem;
    box-shadow: none;
    display: flex;
    flex-direction: column;
    gap: 1.2rem;
  }

  .notice-head {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 1rem;
    flex-wrap: wrap;
    padding-bottom: 1rem;
    border-bottom: 1px solid var(--border-subtle);
  }

  .notice-title {
    margin: 0.25rem 0 0;
    font-family: var(--font-display);
    font-size: 1.44rem;
    font-weight: 600;
    line-height: 1.2;
    letter-spacing: -0.02em;
    color: var(--text-primary);
  }

  .notice-banner-link {
    display: block;
    border-radius: var(--radius-md);
    overflow: hidden;
    border: 1px solid var(--border);
    background: var(--bg-surface-low);
    transition: border-color 0.16s ease;
  }

  .notice-banner-link:hover {
    border-color: var(--accent);
    box-shadow: none;
  }

  .notice-banner-frame {
    border-radius: var(--radius-md);
    overflow: hidden;
    border: 1px solid var(--border);
    background: var(--bg-surface-low);
  }

  .notice-banner-img {
    display: block;
    width: 100%;
    height: auto;
    max-height: 520px;
    object-fit: contain;
  }

  .notice-copy {
    display: flex;
    flex-direction: column;
    gap: 0.65rem;
    max-width: 68ch;
  }

  .notice-copy p {
    margin: 0;
    font-size: 0.92rem;
    line-height: 1.55;
    color: var(--text-secondary);
  }

  .notice-actions {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.75rem;
    flex-wrap: wrap;
    padding-top: 1rem;
    border-top: 1px solid var(--border-subtle);
  }

  .notice-actions-right {
    display: flex;
    align-items: center;
    gap: 0.6rem;
    flex-wrap: wrap;
    margin-left: auto;
  }

  .notice-actions .btn {
    min-height: 38px;
    padding: 0.5rem 1.05rem;
  }

  @media (max-width: 640px) {
    .aviso-wrap {
      padding: 1.25rem 1rem 64px;
    }

    .notice-card {
      padding: 1.15rem;
    }

    .notice-actions {
      flex-direction: column-reverse;
      align-items: stretch;
    }

    .notice-actions-right {
      margin-left: 0;
      width: 100%;
    }

    .notice-actions .btn {
      width: 100%;
    }
  }
`;

function sanitizeSafeUrl(raw: string | null | undefined): string {
  const val = (raw ?? '').trim();
  if (!val) return '';
  if (/^(javascript|data|vbscript):/i.test(val)) return '';
  if (/^(\/(?!\/)|https?:\/\/|[a-z0-9._-]+\/)/i.test(val)) return val;
  return '';
}

interface ParsedAvisoLogon {
  title: string;
  bannerSrc: string;
  bannerAlt: string;
  externalHref: string;
  paragraphs: string[];
  buttons: Array<{ label: string; element: HTMLElement }>;
}

function parseAvisoLogon(doc: Document): ParsedAvisoLogon {
  const form = doc.querySelector('#conteudo form[action*="telaAvisoLogon"]') ?? doc.querySelector('#conteudo form');
  const scope = form ?? doc.querySelector('#conteudo') ?? doc.body;

  const title =
    normalizeSpace(scope.querySelector('h2:not(.sr-only), h3:not(.sr-only)')?.textContent) ||
    'Aviso Institucional';

  const img = scope.querySelector<HTMLImageElement>('img');
  const bannerSrc = sanitizeSafeUrl(img?.getAttribute('src'));
  const bannerAlt = normalizeSpace(img?.getAttribute('alt'));
  const imgLink = img?.closest<HTMLAnchorElement>('a');
  const externalHref = sanitizeSafeUrl(imgLink?.getAttribute('href'));

  const paragraphs = Array.from(scope.querySelectorAll('p'))
    .filter((p) => !p.querySelector('img'))
    .map((p) => normalizeSpace(p.textContent))
    .filter(Boolean);

  const buttons = Array.from(
    scope.querySelectorAll<HTMLElement>('input[type="submit"], input[type="button"], button[type="submit"]'),
  )
    .filter((el) => !el.closest('.sr-only'))
    .map((el) => {
      const rawLabel =
        el instanceof HTMLInputElement
          ? normalizeSpace(el.value)
          : normalizeSpace(el.textContent);
      const label = rawLabel.replace(/\s*>+$/g, '').trim() || 'Continuar';
      return { label, element: el };
    });

  return {
    title,
    bannerSrc,
    bannerAlt,
    externalHref,
    paragraphs,
    buttons,
  };
}

export function mountAvisoLogonUI(
  doc: Document,
  shadow: ShadowRoot,
  theme: 'dark' | 'light',
  onToggleTheme: () => void,
) {
  shadow.host.setAttribute('data-theme', theme);

  const nome = normalizeSpace(doc.querySelector('#info-usuario .nome_usuario')?.textContent) || 'Discente';
  const unidade = normalizeSpace(doc.querySelector('#info-usuario .info_unidade')?.textContent);
  const sairEl = doc.querySelector<HTMLElement>('.sair-sistema a, #sair-sistema a');
  const alterarSenhaEl = doc.querySelector<HTMLElement>('#menu-usuario li.dados-pessoais a');
  const model = parseAvisoLogon(doc);

  const bannerHtml = model.bannerSrc
    ? model.externalHref
      ? `<a class="notice-banner-link" href="${escHtml(model.externalHref)}" target="_blank" rel="noopener noreferrer" title="Abrir notícia completa em nova aba">
          <img class="notice-banner-img" src="${escHtml(model.bannerSrc)}" alt="${escHtml(model.bannerAlt || model.title)}" />
        </a>`
      : `<div class="notice-banner-frame">
          <img class="notice-banner-img" src="${escHtml(model.bannerSrc)}" alt="${escHtml(model.bannerAlt || model.title)}" />
        </div>`
    : '';

  const fallbackText =
    !model.bannerSrc && !model.paragraphs.length
      ? model.bannerAlt || 'Comunicado institucional ativo no SIGAA. Confirme abaixo para acessar os módulos do sistema.'
      : '';

  const copyItems = [...model.paragraphs, ...(fallbackText ? [fallbackText] : [])];
  const copyHtml = copyItems.length
    ? `<div class="notice-copy">${copyItems.map((p) => `<p>${escHtml(p)}</p>`).join('')}</div>`
    : '';

  const actionsHtml = model.buttons
    .map((btn, idx) => {
      const isPrimary = idx === 0 || /continuar|prosseguir|avan[cç]ar/i.test(btn.label);
      return `
        <button type="button" class="btn ${isPrimary ? 'btn-primary' : ''}" data-aviso-btn="${idx}">
          <span>${escHtml(btn.label)}</span>
          ${isPrimary ? ICONS.arrowRight : ''}
        </button>
      `;
    })
    .join('');

  shadow.innerHTML = `
    <style>${AVISO_LOGON_CSS}</style>
    <div class="app-shell">
      <header class="topbar">
        <div class="brand">
          <div class="brand-logo brand-logo-full" aria-label="UFC">${UFC_LOGO_SVG}</div>
          <span class="brand-divider" aria-hidden="true"></span>
          <div>
            <h1 class="brand-title">SIGAA · Aviso Institucional</h1>
            <p class="brand-sub">${escHtml(nome)}${unidade ? ` · ${escHtml(unidade)}` : ''}</p>
          </div>
        </div>
        <div class="topbar-right">
          ${alterarSenhaEl ? `<button type="button" class="btn btn-sm" id="btn-senha">Alterar E-mail/Senha</button>` : ''}
          <button type="button" class="btn btn-icon" id="btn-theme" title="Alternar tema" aria-label="Alternar tema">
            ${theme === 'dark' ? ICONS.sun : ICONS.moon}
          </button>
          ${sairEl ? `<button type="button" class="btn btn-sm" id="btn-sair">${ICONS.logout}<span>Sair</span></button>` : ''}
        </div>
      </header>

      <main class="aviso-wrap">
        <section class="notice-card" aria-labelledby="aviso-logon-title">
          <div class="notice-head">
            <div>
              <h2 class="notice-title" id="aviso-logon-title">${escHtml(model.title)}</h2>
            </div>
            <span class="badge badge-accent">Aviso pós-login</span>
          </div>

          ${bannerHtml}
          ${copyHtml}

          <div class="notice-actions">
            ${
              model.externalHref
                ? `<a class="btn btn-sm" href="${escHtml(model.externalHref)}" target="_blank" rel="noopener noreferrer">
                    <span>Ler comunicado completo</span>
                    ${ICONS.arrowUpRight}
                  </a>`
                : '<span></span>'
            }
            <div class="notice-actions-right">
              ${actionsHtml}
            </div>
          </div>
        </section>
      </main>
    </div>
  `;

  shadow.getElementById('btn-theme')?.addEventListener('click', onToggleTheme);
  shadow.getElementById('btn-sair')?.addEventListener('click', () => triggerClick(sairEl, 'Saindo...'));
  shadow.getElementById('btn-senha')?.addEventListener('click', () => triggerClick(alterarSenhaEl, 'Alterar Senha'));

  shadow.querySelectorAll<HTMLElement>('[data-aviso-btn]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.getAttribute('data-aviso-btn'));
      const entry = model.buttons[idx];
      if (entry) triggerClick(entry.element, `${entry.label}...`);
    });
  });
}
