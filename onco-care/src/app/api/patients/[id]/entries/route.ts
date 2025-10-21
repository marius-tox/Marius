import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const entries = await prisma.symptomEntry.findMany({
    where: { patientId: id },
    include: { painPoints: true, medications: { include: { medication: true } } },
    orderBy: { onsetAt: 'desc' },
  });
  return NextResponse.json(entries);
}
