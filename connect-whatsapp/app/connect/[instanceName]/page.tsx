'use client';

import { useEffect, useRef, useState } from 'react';
import { useParams } from 'next/navigation';

type Status = 'loading' | 'qrcode' | 'connected' | 'error';

const POLL_INTERVAL_MS = 3000;

export default function ConnectPage() {
  const params = useParams<{ instanceName: string }>();
  const instanceName = decodeURIComponent(params.instanceName);

  const [status, setStatus] = useState<Status>('loading');
  const [qrcode, setQrcode] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState('');
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);

  function stopPolling() {
    if (pollRef.current) {
      clearInterval(pollRef.current);
      pollRef.current = null;
    }
  }

  function startPolling() {
    stopPolling();
    pollRef.current = setInterval(async () => {
      try {
        const res = await fetch(
          `/api/evolution/status?instance=${encodeURIComponent(instanceName)}`,
          { cache: 'no-store' }
        );
        const data = await res.json();
        if (data.state === 'open' || data.state === 'connected') {
          setStatus('connected');
          stopPolling();
        }
      } catch {
        // silencioso — a próxima tentativa de polling resolve sozinha
      }
    }, POLL_INTERVAL_MS);
  }

  async function requestQrCode() {
    setStatus('loading');
    setErrorMsg('');
    try {
      const res = await fetch('/api/evolution/connect', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ instanceName }),
      });
      const data = await res.json();

      if (!res.ok) throw new Error(data.error || 'Erro ao gerar o QR code');

      if (data.status === 'connected') {
        setStatus('connected');
        return;
      }

      setQrcode(data.qrcode);
      setStatus('qrcode');
      startPolling();
    } catch (err: any) {
      setErrorMsg(err?.message || 'Erro inesperado');
      setStatus('error');
    }
  }

  useEffect(() => {
    requestQrCode();
    return () => stopPolling();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [instanceName]);

  return (
    <main className="wrap">
      <div className="card">
        <div className="eyebrow">Conexão WhatsApp</div>

        {status === 'loading' && (
          <>
            <div className="spin" />
            <p className="sub">Gerando QR code...</p>
          </>
        )}

        {status === 'qrcode' && qrcode && (
          <>
            <h1 className="title">Escaneie para conectar</h1>
            <p className="sub">
              Abra o WhatsApp no seu celular, toque em <strong>Mais opções → Aparelhos
              conectados → Conectar um aparelho</strong> e aponte a câmera para o código abaixo.
            </p>
            <img src={qrcode} alt="QR code de conexão do WhatsApp" className="qr" />
            <div className="live-pill">
              <span className="dot" /> Aguardando leitura...
            </div>
            <div>
              <button className="btn-ghost" onClick={requestQrCode}>
                Gerar novo QR code
              </button>
            </div>
          </>
        )}

        {status === 'connected' && (
          <>
            <div className="check">✓</div>
            <h1 className="title">WhatsApp conectado!</h1>
            <p className="sub">Sua automação já está pronta para funcionar. Pode fechar esta página.</p>
          </>
        )}

        {status === 'error' && (
          <>
            <h1 className="title text-red">Não foi possível conectar</h1>
            <p className="sub">{errorMsg}</p>
            <button className="btn-primary" onClick={requestQrCode}>
              Tentar novamente
            </button>
          </>
        )}
      </div>
    </main>
  );
}
