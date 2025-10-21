import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const entry = await prisma.symptomEntry.findUnique({
    where: { id },
    include: { painPoints: true, medications: { include: { medication: true } } },
  });
  if (!entry) return NextResponse.json({ error: 'not found' }, { status: 404 });
  return NextResponse.json(entry);
}

export async function DELETE(_request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  await prisma.symptomEntry.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
