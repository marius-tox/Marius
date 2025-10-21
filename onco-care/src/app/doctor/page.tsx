"use client";
import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';

type Patient = {
  id: string;
  user: { name: string; email: string };
};

type PainPoint = { intensity: number };
type MedicationLink = { medication: { name: string } };
type Entry = {
  id: string;
  onsetAt: string;
  durationMinutes?: number | null;
  nausea: boolean;
  vomiting: boolean;
  weakness: boolean;
  shortnessOfBreath: boolean;
  pain: boolean;
  insomnia: boolean;
  physicalDeterioration: boolean;
  painPoints?: PainPoint[];
  medications?: MedicationLink[];
};

export default function DoctorPage() {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [selectedId, setSelectedId] = useState<string>('');
  const [entries, setEntries] = useState<Entry[]>([]);

  useEffect(() => {
    fetch('/api/patients').then((r) => r.json()).then(setPatients);
  }, []);

  useEffect(() => {
    if (selectedId) fetch(`/api/patients/${selectedId}/entries`).then((r) => r.json()).then(setEntries);
  }, [selectedId]);

  const selectedPatient = useMemo(() => patients.find((p) => p.id === selectedId), [patients, selectedId]);

  return (
    <div className="max-w-6xl mx-auto p-6 grid md:grid-cols-3 gap-8">
      <div className="md:col-span-1">
        <h1 className="text-2xl font-semibold mb-4">Doctor - Patients</h1>
        <ul className="space-y-2">
          {patients.map((p) => (
            <li key={p.id}>
              <button
                className={`w-full text-left px-3 py-2 rounded border ${selectedId === p.id ? 'bg-blue-50 border-blue-300' : 'bg-white'}`}
                onClick={() => setSelectedId(p.id)}
              >
                <div className="font-medium">{p.user.name}</div>
                <div className="text-xs text-gray-600">{p.user.email}</div>
              </button>
            </li>
          ))}
        </ul>
      </div>

      <div className="md:col-span-2">
        {selectedPatient ? (
          <div>
            <h2 className="text-xl font-medium mb-2">{selectedPatient.user.name} - Entries</h2>
            <div className="space-y-3">
              {entries.map((e) => (
                <div key={e.id} className="rounded border bg-white p-3">
                  <div className="flex justify-between text-sm text-gray-600">
                    <span>{new Date(e.onsetAt).toLocaleString()}</span>
                    {e.durationMinutes ? <span>Duration: {e.durationMinutes} min</span> : null}
                  </div>
                  <div className="text-sm mt-1">Nausea: {e.nausea ? 'Yes' : 'No'} | Vomiting: {e.vomiting ? 'Yes' : 'No'} | Weakness: {e.weakness ? 'Yes' : 'No'} | SOB: {e.shortnessOfBreath ? 'Yes' : 'No'} | Pain: {e.pain ? 'Yes' : 'No'} | Insomnia: {e.insomnia ? 'Yes' : 'No'} | Physical deterioration: {e.physicalDeterioration ? 'Yes' : 'No'}</div>
                  {e.painPoints?.length ? (
                    <div className="text-sm text-gray-700 mt-1">Pain points: {e.painPoints.length} (avg intensity {Math.round(e.painPoints.reduce((acc: number, p: PainPoint) => acc + p.intensity, 0) / e.painPoints.length)})</div>
                  ) : null}
                  {e.medications?.length ? (
                    <div className="text-sm text-gray-700 mt-1">Meds: {e.medications.map((m: MedicationLink) => m.medication.name).join(', ')}</div>
                  ) : null}
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="text-gray-600">Select a patient to view entries.</div>
        )}
        <div className="mt-4">
          <Link className="rounded border px-4 py-2" href="/">Home</Link>
        </div>
      </div>
    </div>
  );
}
