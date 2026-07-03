import { NextRequest, NextResponse } from 'next/server';
import { getStatus } from '@/lib/evolution';

export async function GET(req: NextRequest) {
  const instanceName = req.nextUrl.searchParams.get('instance');

  if (!instanceName) {
    return NextResponse.json({ error: 'parâmetro instance é obrigatório' }, { status: 400 });
  }

  try {
    const state = await getStatus(instanceName);
    return NextResponse.json({ state });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || 'Erro inesperado' }, { status: 500 });
  }
}
