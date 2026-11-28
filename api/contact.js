/**
 * SAV-SCC, SU, LDA. — Vercel Serverless Function
 * Endpoint: /api/contact
 *
 * NOTA: O formulário de contacto do website utiliza agora a abordagem mailto:,
 * sem envio automático pelo servidor. Este endpoint é preservado para eventual
 * integração futura (webhook, CRM ou serviço de email).
 *
 * Responde com 503 e informação clara ao invés de expor detalhes técnicos.
 */

export default async function handler(req, res) {
  res.setHeader('Content-Type', 'application/json');

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ success: false, error: 'Método não permitido. Utilize POST.' });
  }

  // O envio automático por servidor não está activo.
  // O formulário do website utiliza o protocolo mailto: no dispositivo do visitante.
  return res.status(503).json({
    success: false,
    notConfigured: true,
    error:
      'O envio automático por servidor não está activo. ' +
      'Por favor, utilize o formulário do website para enviar o seu pedido via email ou WhatsApp.',
  });
}
