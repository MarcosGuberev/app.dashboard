import { NextRequest, NextResponse } from 'next/server';
import { getStatus, getQrCode, createInstance } from '@/lib/evolution';

const OPEN_STATES = ['open', 'connected'];

export async function POST(req: NextRequest) {
  try {
    const { instanceName } = await req.json();

    if (!instanceName || typeof instanceName !== 'string') {
      return NextResponse.json({ error: 'instanceName é obrigatório' }, { status: 400 });
    }

    const currentStatus = await getStatus(instanceName);

    if (OPEN_STATES.includes(currentStatus)) {
      return NextResponse.json({ status: 'connected' });
    }

    // Se a instância não existe ainda na Evolution, cria antes de pedir o QR
    if (currentStatus === 'not_found') {
      await createInstance(instanceName);
    }

    const qrcode = await getQrCode(instanceName);

    if (!qrcode) {
      return NextResponse.json(
        { error: 'Não foi possível gerar o QR code. Tente novamente em instantes.' },
        { status: 502 }
      );
    }

    return NextResponse.json({ status: 'qrcode', qrcode });
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || 'Erro inesperado ao conectar' },
      { status: 500 }
    );
  }
}
