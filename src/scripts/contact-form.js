/**
 * SAV-SCC, SU, LDA. — Formulário de Contacto via Aplicação de Email
 * Abordagem: mailto: com mensagem profissional pré-formatada.
 * Sem dependências externas. Sem envio automático pelo servidor.
 */

// Destinatário oficial da SAV-SCC, SU, LDA.
const CONTACT_EMAIL = 'savscclda@gmail.com';

// Número oficial de WhatsApp (para alternativa de contacto)
const WHATSAPP_NUMBER = '258828210526';
const PHONE_NUMBER   = '+258828210526';

export function initContactForm() {
  const form            = document.querySelector('#contact-form');
  const submitBtn       = document.querySelector('#btn-submit-contact');
  const statusContainer = document.querySelector('#form-status-message');

  if (!form || !submitBtn) return;

  // ── Pré-seleção inteligente do serviço a partir de parâmetros de URL ──────
  const serviceSelect = form.querySelector('#contact-service');
  if (serviceSelect) {
    try {
      const urlParams   = new URLSearchParams(window.location.search);
      const servicoParam = urlParams.get('servico');
      if (servicoParam) {
        const paramLower = servicoParam.toLowerCase();
        for (let i = 0; i < serviceSelect.options.length; i++) {
          const opt      = serviceSelect.options[i];
          const valLower = opt.value.toLowerCase();
          if (
            valLower.includes(paramLower) ||
            (paramLower.includes('contab') && valLower.includes('contabilidade')) ||
            (paramLower.includes('fisc')   && valLower.includes('fiscalidade'))  ||
            ((paramLower.includes('finan') || paramLower.includes('gestao-finan')) &&
              (valLower.includes('financeira') || valLower.includes('gestao financeira'))) ||
            ((paramLower.includes('org') || paramLower.includes('empresarial')) &&
              valLower.includes('organizacao'))
          ) {
            serviceSelect.selectedIndex = i;
            break;
          }
        }
      }
    } catch {
      // Degradação graciosa — não bloqueia o formulário
    }
  }

  // ── Gestão do estado de dados preenchidos ─────────────────────────────────
  // Guarda o payload durante o fluxo de confirmação para o botão mailto:
  let pendingPayload = null;

  // ── Tratador de submissão ─────────────────────────────────────────────────
  const handleFormSubmit = (event) => {
    if (event) event.preventDefault();

    const nameInput     = form.querySelector('#contact-name');
    const companyInput  = form.querySelector('#contact-company');
    const contactInput  = form.querySelector('#contact-info');
    const serviceInput  = form.querySelector('#contact-service');
    const messageInput  = form.querySelector('#contact-message');
    const honeypotInput = form.querySelector('input[name="website_url_hp"]');

    // Rejeição silenciosa de bots via honeypot
    if (honeypotInput && honeypotInput.value.trim().length > 0) return;

    // ── Validação dos campos obrigatórios ──────────────────────────────────
    let isValid         = true;
    let firstInvalidInput = null;

    [nameInput, contactInput, serviceInput, messageInput].forEach((input) => {
      if (!input) return;
      if (!input.value.trim()) {
        input.setAttribute('aria-invalid', 'true');
        input.style.borderColor = 'var(--color-error, #ef4444)';
        if (!firstInvalidInput) firstInvalidInput = input;
        isValid = false;
      } else {
        input.setAttribute('aria-invalid', 'false');
        input.style.borderColor = '';
      }
    });

    if (!isValid) {
      if (statusContainer) {
        statusContainer.innerHTML = renderErrorBanner(
          'Campos incompletos: Por favor, preencha todos os campos assinalados com preenchimento obrigatório.'
        );
      }
      if (firstInvalidInput) firstInvalidInput.focus();
      return;
    }

    // Limpar erros anteriores
    if (statusContainer) statusContainer.innerHTML = '';

    // ── Construir payload com os dados reais ──────────────────────────────
    pendingPayload = {
      nome:     nameInput.value.trim(),
      empresa:  companyInput ? companyInput.value.trim() : '',
      contacto: contactInput.value.trim(),
      servico:  serviceInput.value,
      mensagem: messageInput.value.trim(),
    };

    // ── Construir mailto: ─────────────────────────────────────────────────
    const mailtoUrl = buildMailtoUrl(pendingPayload);

    // ── WhatsApp de contingência ──────────────────────────────────────────
    const whatsappUrl = buildWhatsappUrl(pendingPayload);

    // ── Apresentar painel de confirmação ──────────────────────────────────
    if (statusContainer) {
      statusContainer.innerHTML = renderConfirmationPanel(mailtoUrl, whatsappUrl);

      // Comportamento do botão "Abrir aplicação de email"
      const mailtoBtn = statusContainer.querySelector('#btn-open-email-client');
      if (mailtoBtn) {
        mailtoBtn.addEventListener('click', () => {
          handleMailtoClick(mailtoUrl, whatsappUrl, statusContainer, pendingPayload);
        });
      }

      // Scroll suave até ao painel de confirmação
      statusContainer.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  };

  form.addEventListener('submit', handleFormSubmit);
}

// ════════════════════════════════════════════════════════════════════════════
// CONSTRUÇÃO DO MAILTO:
// ════════════════════════════════════════════════════════════════════════════

/**
 * Constrói uma mensagem profissional em texto simples e devolve o URL mailto:
 * com destinatário, assunto e corpo devidamente codificados.
 */
function buildMailtoUrl(payload) {
  const { nome, empresa, contacto, servico, mensagem } = payload;

  // Assunto
  const subject = `Pedido de contacto — SAV-SCC, SU, LDA. | ${servico}`;

  // Corpo da mensagem em texto simples, formatado profissionalmente
  const lines = [];

  lines.push('Exmos. Senhores,');
  lines.push('');
  lines.push(
    'Venho por este meio entrar em contacto com a SAV-SCC, SU, LDA., ' +
    `para solicitar informações sobre os vossos serviços de ${servico}.`
  );
  lines.push('');
  lines.push('──────────────────────────────────────────');
  lines.push('DADOS DE CONTACTO');
  lines.push('──────────────────────────────────────────');
  lines.push(`Nome:     ${nome}`);
  if (empresa) {
    lines.push(`Empresa:  ${empresa}`);
  }
  lines.push(`Contacto: ${contacto}`);
  lines.push('');
  lines.push('──────────────────────────────────────────');
  lines.push('ÁREA DE INTERESSE');
  lines.push('──────────────────────────────────────────');
  lines.push(servico);
  lines.push('');
  lines.push('──────────────────────────────────────────');
  lines.push('MENSAGEM');
  lines.push('──────────────────────────────────────────');
  lines.push(mensagem);
  lines.push('');
  lines.push('──────────────────────────────────────────');
  lines.push('');
  lines.push('Agradeço desde já a atenção dispensada e aguardo o vosso contacto.');
  lines.push('');
  lines.push('Com os melhores cumprimentos,');
  lines.push(nome);

  const body = lines.join('\n');

  return (
    `mailto:${CONTACT_EMAIL}` +
    `?subject=${encodeURIComponent(subject)}` +
    `&body=${encodeURIComponent(body)}`
  );
}

// ════════════════════════════════════════════════════════════════════════════
// CONSTRUÇÃO DO URL DE WHATSAPP (alternativa)
// ════════════════════════════════════════════════════════════════════════════

function buildWhatsappUrl(payload) {
  const { nome, empresa, servico, mensagem } = payload;
  const text =
    `Olá SAV-SCC, SU, LDA., o meu nome é ${nome}` +
    (empresa ? ` da empresa ${empresa}` : '') +
    `. Gostaria de solicitar informações sobre ${servico}.\n\nDescrição: ${mensagem}`;
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
}

// ════════════════════════════════════════════════════════════════════════════
// COMPORTAMENTO DO CLIQUE NO BOTÃO MAILTO:
// ════════════════════════════════════════════════════════════════════════════

/**
 * Tenta abrir o cliente de email via mailto:.
 * Depois de um breve intervalo, verifica se o documento perdeu o foco
 * (indicador de que o cliente de email foi aberto).
 * Se não houver resposta, apresenta alternativa.
 */
function handleMailtoClick(mailtoUrl, whatsappUrl, statusContainer, payload) {
  // Abrir o cliente de email
  window.location.href = mailtoUrl;

  // Verificar após 1,5 s se o cliente foi aberto
  // (se a janela perdeu o foco, o cliente foi acionado com sucesso)
  let clientOpened = false;

  const onBlur = () => {
    clientOpened = true;
    window.removeEventListener('blur', onBlur);
  };
  window.addEventListener('blur', onBlur);

  setTimeout(() => {
    window.removeEventListener('blur', onBlur);
    if (!clientOpened) {
      // Cliente de email pode não estar configurado — mostrar alternativa
      statusContainer.innerHTML = renderFallbackPanel(mailtoUrl, whatsappUrl, payload);
    }
  }, 1500);
}

// ════════════════════════════════════════════════════════════════════════════
// RENDERIZAÇÃO DE PAINÉIS HTML
// ════════════════════════════════════════════════════════════════════════════

/** Painel de confirmação — apresentado após validação bem-sucedida */
function renderConfirmationPanel(mailtoUrl, whatsappUrl) {
  return `
    <div
      style="
        background-color: #f0f7ff;
        border: 1px solid #bfdbfe;
        border-radius: var(--radius-md);
        padding: var(--space-5) var(--space-5);
        margin-top: var(--space-4);
        font-family: var(--font-family-sans);
      "
      role="status"
      aria-live="polite"
    >
      <!-- Ícone + Título -->
      <div style="display: flex; align-items: center; gap: 10px; margin-bottom: var(--space-3);">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#1d4ed8" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="flex-shrink:0;">
          <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path>
          <polyline points="22,6 12,13 2,6"></polyline>
        </svg>
        <strong style="font-size: var(--font-size-base); color: #1e3a5f;">
          O seu pedido está pronto para ser enviado!
        </strong>
      </div>

      <!-- Descrição -->
      <p style="font-size: var(--font-size-sm); color: #334155; line-height: 1.6; margin: 0 0 var(--space-4) 0;">
        Preparámos a sua mensagem com os dados fornecidos. Ao continuar, será aberta a aplicação de
        email configurada no seu dispositivo, onde poderá rever o conteúdo e concluir o envio para
        a nossa equipa.
      </p>

      <!-- Botão principal: Abrir cliente de email -->
      <button
        type="button"
        id="btn-open-email-client"
        style="
          display: inline-flex;
          align-items: center;
          gap: 8px;
          background-color: #001a33;
          color: #ffffff;
          border: none;
          border-radius: var(--radius-md);
          padding: 0.75rem 1.4rem;
          font-size: var(--font-size-sm);
          font-weight: var(--font-weight-semibold);
          font-family: var(--font-family-sans);
          cursor: pointer;
          width: 100%;
          justify-content: center;
          transition: background-color 0.2s ease;
          margin-bottom: var(--space-3);
        "
        onmouseover="this.style.backgroundColor='#002a4d'"
        onmouseout="this.style.backgroundColor='#001a33'"
        aria-label="Abrir a aplicação de email para enviar o pedido de contacto"
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path>
          <polyline points="22,6 12,13 2,6"></polyline>
        </svg>
        Abrir aplicação de email →
      </button>

      <!-- Nota sobre o processo -->
      <p style="font-size: var(--font-size-xs); color: #64748b; line-height: 1.5; margin: 0 0 var(--space-4) 0; text-align: center;">
        O envio só será concluído depois de confirmar a mensagem na sua aplicação de email.
      </p>

      <!-- Divisor -->
      <div style="border-top: 1px solid #dbeafe; margin: var(--space-3) 0;"></div>

      <!-- Alternativas de contacto -->
      <p style="font-size: var(--font-size-xs); color: #64748b; margin: 0 0 var(--space-2) 0; font-weight: 500;">
        Alternativas de contacto directo:
      </p>
      <div style="display: flex; gap: var(--space-2); flex-wrap: wrap;">
        <a
          href="${whatsappUrl}"
          target="_blank"
          rel="noopener noreferrer"
          class="btn-whatsapp-direct"
          style="padding: 0.5rem 0.9rem; font-size: var(--font-size-xs); text-decoration: none; flex: 1; min-width: 140px; text-align: center;"
          aria-label="Enviar pedido via WhatsApp"
        >
          Enviar via WhatsApp →
        </a>
        <a
          href="tel:${PHONE_NUMBER}"
          class="btn-call-direct"
          style="padding: 0.5rem 0.9rem; font-size: var(--font-size-xs); text-decoration: none; flex: 1; min-width: 140px; text-align: center;"
          aria-label="Ligar para a SAV-SCC"
        >
          Ligar: ${PHONE_NUMBER}
        </a>
      </div>
    </div>
  `;
}

/** Painel de alternativa — apresentado se o cliente de email não for detectado */
function renderFallbackPanel(mailtoUrl, whatsappUrl, payload) {
  const { nome, empresa, contacto, servico, mensagem } = payload;
  const empresaLine = empresa ? `Empresa:  ${empresa}\n` : '';
  const copyContent =
    `Nome:     ${nome}\n` +
    empresaLine +
    `Contacto: ${contacto}\n` +
    `Área:     ${servico}\n\n` +
    `Mensagem:\n${mensagem}`;

  return `
    <div
      style="
        background-color: #fffbeb;
        border: 1px solid #fde68a;
        border-radius: var(--radius-md);
        padding: var(--space-5);
        margin-top: var(--space-4);
        font-family: var(--font-family-sans);
      "
      role="alert"
    >
      <!-- Título -->
      <div style="display: flex; align-items: center; gap: 10px; margin-bottom: var(--space-2);">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#b45309" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="flex-shrink:0;">
          <circle cx="12" cy="12" r="10"></circle>
          <line x1="12" y1="8" x2="12" y2="12"></line>
          <line x1="12" y1="16" x2="12.01" y2="16"></line>
        </svg>
        <strong style="font-size: var(--font-size-sm); color: #78350f;">
          Não foi possível abrir a aplicação de email automaticamente
        </strong>
      </div>

      <p style="font-size: var(--font-size-xs); color: #92400e; line-height: 1.6; margin: 0 0 var(--space-3) 0;">
        O seu dispositivo pode não ter um cliente de email configurado. Pode tentar novamente
        ou utilizar uma das alternativas abaixo:
      </p>

      <!-- Tentar novamente + WhatsApp + Telefone -->
      <div style="display: flex; gap: var(--space-2); flex-wrap: wrap; margin-bottom: var(--space-4);">
        <a
          href="${mailtoUrl}"
          style="
            display: inline-flex; align-items: center; gap: 6px;
            background-color: #001a33; color: #ffffff;
            border-radius: var(--radius-md);
            padding: 0.55rem 1rem;
            font-size: var(--font-size-xs);
            font-weight: 600;
            font-family: var(--font-family-sans);
            text-decoration: none;
            flex: 1; min-width: 140px; text-align: center; justify-content: center;
          "
          aria-label="Tentar abrir o cliente de email novamente"
        >
          Tentar novamente →
        </a>
        <a
          href="${whatsappUrl}"
          target="_blank"
          rel="noopener noreferrer"
          class="btn-whatsapp-direct"
          style="padding: 0.55rem 1rem; font-size: var(--font-size-xs); text-decoration: none; flex: 1; min-width: 140px; text-align: center;"
          aria-label="Enviar pedido via WhatsApp"
        >
          Enviar via WhatsApp →
        </a>
        <a
          href="tel:${PHONE_NUMBER}"
          class="btn-call-direct"
          style="padding: 0.55rem 1rem; font-size: var(--font-size-xs); text-decoration: none; flex: 1; min-width: 140px; text-align: center;"
          aria-label="Ligar para a SAV-SCC"
        >
          Ligar: ${PHONE_NUMBER}
        </a>
      </div>

      <!-- Dados copiáveis -->
      <p style="font-size: var(--font-size-xs); color: #78350f; font-weight: 600; margin: 0 0 6px 0;">
        Ou copie os seus dados e envie manualmente para
        <a href="mailto:${CONTACT_EMAIL}" style="color: #1d4ed8;">${CONTACT_EMAIL}</a>:
      </p>
      <pre
        id="copy-data-block"
        style="
          background-color: #fefce8;
          border: 1px solid #fde68a;
          border-radius: 6px;
          padding: var(--space-3);
          font-size: var(--font-size-xs);
          line-height: 1.6;
          white-space: pre-wrap;
          word-break: break-word;
          color: #1e293b;
          margin: 0 0 var(--space-2) 0;
          font-family: var(--font-family-sans);
        "
        aria-label="Dados do seu pedido de contacto para copiar"
      >${escapeHtml(copyContent)}</pre>
      <button
        type="button"
        onclick="
          const el = document.getElementById('copy-data-block');
          if (el) {
            navigator.clipboard.writeText(el.innerText).then(() => {
              this.textContent = 'Copiado!';
              setTimeout(() => { this.textContent = 'Copiar dados'; }, 2000);
            }).catch(() => {
              this.textContent = 'Seleccione e copie manualmente';
            });
          }
        "
        style="
          background: transparent;
          border: 1px solid #fbbf24;
          border-radius: var(--radius-md);
          padding: 0.4rem 0.9rem;
          font-size: var(--font-size-xs);
          color: #78350f;
          cursor: pointer;
          font-family: var(--font-family-sans);
        "
        aria-label="Copiar dados do pedido para a área de transferência"
      >
        Copiar dados
      </button>
    </div>
  `;
}

/** Faixa de erro de validação */
function renderErrorBanner(message) {
  return `
    <div
      style="
        background-color: #fef2f2;
        border: 1px solid #fecaca;
        color: #991b1b;
        padding: var(--space-3) var(--space-4);
        border-radius: var(--radius-md);
        font-size: var(--font-size-xs);
        margin-top: var(--space-4);
        line-height: 1.5;
        font-family: var(--font-family-sans);
      "
      role="alert"
    >
      ${escapeHtml(message)}
    </div>
  `;
}

// ════════════════════════════════════════════════════════════════════════════
// UTILITÁRIO
// ════════════════════════════════════════════════════════════════════════════

/** Escapa caracteres HTML para renderização segura em conteúdo estático */
function escapeHtml(text) {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}
