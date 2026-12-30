import { NextResponse } from 'next/server';

// Automatic WhatsApp delivery is intentionally disabled in the free MVP.
export async function POST() {
  return NextResponse.json(
    { error: 'Envio automático desativado nesta versão gratuita. Use um link wa.me para envio manual.' },
    { status: 501 }
  );
}
