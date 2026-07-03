const BASE_URL = process.env.EVOLUTION_API_URL;
const API_KEY = process.env.EVOLUTION_API_KEY;

function headers() {
  if (!BASE_URL || !API_KEY) {
    throw new Error(
      'EVOLUTION_API_URL ou EVOLUTION_API_KEY não configurados nas variáveis de ambiente'
    );
  }
  return { 'Content-Type': 'application/json', apikey: API_KEY };
}

/**
 * Consulta o status da instância na Evolution Go.
 * Rota confirmada: GET /instance/{instanceName}/status
 * O nome exato do campo de estado no JSON de resposta pode variar
 * (ex: state, status, connectionStatus) — por isso checamos vários.
 */
export async function getStatus(instanceName: string): Promise<string> {
  const res = await fetch(`${BASE_URL}/instance/${instanceName}/status`, {
    headers: headers(),
    cache: 'no-store',
  });

  if (res.status === 404) return 'not_found';
  if (!res.ok) return 'unknown';

  const data = await res.json();

  const state =
    data?.state ??
    data?.status ??
    data?.connectionStatus ??
    data?.instance?.state ??
    data?.instance?.status ??
    'unknown';

  return String(state).toLowerCase();
}

/**
 * Busca o QR code da instância.
 * Rota confirmada: GET /instance/{instanceName}/qrcode
 * Aceita tanto um campo base64 pronto quanto um "code" (string raw do QR),
 * gerando a imagem localmente com a lib `qrcode` nesse segundo caso.
 */
export async function getQrCode(instanceName: string): Promise<string | null> {
  const res = await fetch(`${BASE_URL}/instance/${instanceName}/qrcode`, {
    headers: headers(),
    cache: 'no-store',
  });

  if (!res.ok) return null;

  const data = await res.json();

  const base64 =
    data?.base64 ?? data?.qrcode?.base64 ?? data?.image ?? null;

  if (base64) {
    return base64.startsWith('data:image') ? base64 : `data:image/png;base64,${base64}`;
  }

  const rawCode = data?.code ?? data?.qrcode?.code ?? data?.qr ?? null;
  if (rawCode) {
    const QRCode = (await import('qrcode')).default;
    return QRCode.toDataURL(rawCode, { margin: 1, width: 320 });
  }

  return null;
}

/**
 * Cria a instância na Evolution Go.
 * Rota confirmada: POST /instance/create
 */
export async function createInstance(instanceName: string) {
  const res = await fetch(`${BASE_URL}/instance/create`, {
    method: 'POST',
    headers: headers(),
    body: JSON.stringify({
      instanceName,
      integration: 'WHATSAPP-BAILEYS',
    }),
  });

  if (!res.ok) {
    const text = await res.text();
    // 409/já existe não é um erro real pro nosso fluxo — a instância já está criada
    if (res.status !== 409) {
      throw new Error(`Erro ao criar instância (${res.status}): ${text}`);
    }
  }

  return true;
}
