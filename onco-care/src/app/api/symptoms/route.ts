import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import type { BodyView as PrismaBodyView } from '@prisma/client';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const patientId = searchParams.get('patientId') ?? undefined;
  const entries = await prisma.symptomEntry.findMany({
    where: { patientId },
    include: { painPoints: true, medications: { include: { medication: true } } },
    orderBy: { onsetAt: 'desc' },
  });
  return NextResponse.json(entries);
}

type SymptomsInput = {
  nausea?: boolean;
  vomiting?: boolean;
  weakness?: boolean;
  shortnessOfBreath?: boolean;
  pain?: boolean;
  insomnia?: boolean;
  physicalDeterioration?: boolean;
};

type PainPointInput = {
  view: PrismaBodyView;
  xPercent: number;
  yPercent: number;
  intensity: number; // 0..10
};

type MedicationInput = {
  name: string;
  dose?: string;
  takenAt?: string;
  notes?: string;
};

type SymptomEntryInput = {
  patientId: string;
  onsetAt: string | Date;
  durationMinutes?: number;
  symptoms?: SymptomsInput;
  notes?: string;
  painPoints?: PainPointInput[];
  medications?: MedicationInput[];
};

export async function POST(request: Request) {
  const data: SymptomEntryInput = await request.json();
  const {
    patientId,
    onsetAt,
    durationMinutes,
    symptoms = {},
    notes,
    painPoints = [],
    medications = [],
  } = data ?? {};
  if (!patientId || !onsetAt) {
    return NextResponse.json({ error: 'patientId and onsetAt are required' }, { status: 400 });
  }

  // Prepare nested create data for medications with find-or-create by name
  const medicationCreates = await Promise.all(
    medications.map(async (m: MedicationInput) => {
      const existing = await prisma.medication.findFirst({ where: { name: m.name } });
      const med = existing ?? (await prisma.medication.create({ data: { name: m.name } }));
      return {
        medicationId: med.id,
        dose: m.dose,
        takenAt: m.takenAt ? new Date(m.takenAt) : undefined,
        notes: m.notes,
      };
    })
  );

  const entry = await prisma.symptomEntry.create({
    data: {
      patientId,
      onsetAt: new Date(onsetAt),
      durationMinutes,
      notes,
      nausea: !!symptoms.nausea,
      vomiting: !!symptoms.vomiting,
      weakness: !!symptoms.weakness,
      shortnessOfBreath: !!symptoms.shortnessOfBreath,
      pain: !!symptoms.pain,
      insomnia: !!symptoms.insomnia,
      physicalDeterioration: !!symptoms.physicalDeterioration,
      painPoints: {
        create: painPoints.map((p: PainPointInput) => ({
          view: p.view,
          xPercent: p.xPercent,
          yPercent: p.yPercent,
          intensity: p.intensity,
        })),
      },
      medications: {
        create: medicationCreates,
      },
    },
    include: { painPoints: true, medications: { include: { medication: true } } },
  });

  return NextResponse.json(entry);
}
