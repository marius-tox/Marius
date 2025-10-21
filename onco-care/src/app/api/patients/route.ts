import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  const patients = await prisma.patient.findMany({
    include: {
      user: true,
      doctor: true,
    },
    orderBy: { createdAt: 'desc' },
  });
  return NextResponse.json(patients);
}

export async function POST(request: Request) {
  const data = await request.json();
  const { name, email, doctorId, phone, birthDate, diagnosis } = data ?? {};
  if (!name || !email) {
    return NextResponse.json({ error: 'name and email are required' }, { status: 400 });
  }
  const user = await prisma.user.create({
    data: {
      name,
      email,
      phone,
      role: 'PATIENT',
      patientProfile: {
        create: {
          doctorId,
          birthDate: birthDate ? new Date(birthDate) : undefined,
          diagnosis,
        },
      },
    },
    include: { patientProfile: true },
  });
  return NextResponse.json(user);
}
