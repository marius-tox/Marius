"use client";
import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { BodyMap, PainPoint } from '@/components/BodyMap';

const symptomList = [
  { key: 'nausea', label: 'Nausea' },
  { key: 'vomiting', label: 'Vomiting' },
  { key: 'weakness', label: 'Weakness' },
  { key: 'shortnessOfBreath', label: 'Shortness of breath' },
  { key: 'pain', label: 'Pain' },
  { key: 'insomnia', label: 'Insomnia' },
  { key: 'physicalDeterioration', label: 'Deterioration of physical capabilities' },
] as const;

type Symptoms = Partial<Record<(typeof symptomList)[number]['key'], boolean>>;

type MedicationInput = {
  name: string;
  dose?: string;
  takenAt?: string;
  notes?: string;
};

export default function PatientPage() {
  const [patientId, setPatientId] = useState<string>('');
  const [onsetAt, setOnsetAt] = useState<string>('');
  const [durationMinutes, setDurationMinutes] = useState<string>('');
  const [symptoms, setSymptoms] = useState<Symptoms>({});
  const [painPoints, setPainPoints] = useState<PainPoint[]>([]);
  const [notes, setNotes] = useState<string>('');
  const [medications, setMedications] = useState<MedicationInput[]>([]);
  const [newMedication, setNewMedication] = useState<MedicationInput>({ name: '' });
  const [submitting, setSubmitting] = useState(false);
  type RecentEntry = {
    id: string;
    onsetAt: string;
    painPoints?: Array<{ id: string }>
    medications?: Array<{ medication: { name: string } }>
    [key: string]: unknown;
  };
  const [recent, setRecent] = useState<RecentEntry[]>([]);

  useEffect(() => {
    // Demo: auto-create a patient if none set; in real app, use auth
    if (!patientId) {
      (async () => {
        const res = await fetch('/api/patients', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name: 'Demo Patient', email: `patient_${Date.now()}@demo.local` }),
        });
        const user = await res.json();
        setPatientId(user.patientProfile.id);
      })();
    }
  }, [patientId]);

  useEffect(() => {
    if (patientId) {
      fetch(`/api/patients/${patientId}/entries`).then((r) => r.json()).then(setRecent);
    }
  }, [patientId]);

  function toggleSymptom(key: keyof Symptoms) {
    setSymptoms((prev) => ({ ...prev, [key]: !prev[key] }));
  }

  function addMedication() {
    if (!newMedication.name.trim()) return;
    setMedications((prev) => [...prev, newMedication]);
    setNewMedication({ name: '' });
  }

  async function submit() {
    if (!patientId || !onsetAt) return;
    setSubmitting(true);
    try {
      const res = await fetch('/api/symptoms', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          patientId,
          onsetAt,
          durationMinutes: durationMinutes ? Number(durationMinutes) : undefined,
          symptoms,
          notes,
          painPoints,
          medications,
        }),
      });
      if (!res.ok) throw new Error('Failed to save');
      setOnsetAt('');
      setDurationMinutes('');
      setSymptoms({});
      setPainPoints([]);
      setNotes('');
      setMedications([]);
      const entry = await res.json();
      setRecent((prev) => [entry, ...prev]);
    } finally {
      setSubmitting(false);
    }
  }

  const symptomChecks = useMemo(() => (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
      {symptomList.map((s) => (
        <label key={s.key} className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={!!symptoms[s.key]}
            onChange={() => toggleSymptom(s.key)}
          />
          <span>{s.label}</span>
        </label>
      ))}
    </div>
  ), [symptoms]);

  return (
    <div className="max-w-5xl mx-auto p-6 space-y-8">
      <h1 className="text-2xl font-semibold">Patient - Log Symptoms</h1>

      <div className="grid md:grid-cols-2 gap-8">
        <div className="space-y-6">
          <div className="space-y-2">
            <label className="block text-sm font-medium">Onset time</label>
            <input
              type="datetime-local"
              className="w-full border rounded px-3 py-2"
              value={onsetAt}
              onChange={(e) => setOnsetAt(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <label className="block text-sm font-medium">Duration (minutes)</label>
            <input
              type="number"
              className="w-full border rounded px-3 py-2"
              value={durationMinutes}
              onChange={(e) => setDurationMinutes(e.target.value)}
              min={0}
            />
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-medium">Symptoms</label>
            {symptomChecks}
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-medium">Notes</label>
            <textarea
              className="w-full border rounded px-3 py-2"
              rows={4}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>
        </div>

        <div className="space-y-4">
          <label className="block text-sm font-medium">Pain body map</label>
          <BodyMap value={painPoints} onChange={setPainPoints} />
        </div>
      </div>

      <div className="space-y-4">
        <h2 className="text-xl font-medium">Medications</h2>
        <div className="flex flex-col sm:flex-row gap-2">
          <input
            placeholder="Medication name"
            className="border rounded px-3 py-2 flex-1"
            value={newMedication.name}
            onChange={(e) => setNewMedication((m) => ({ ...m, name: e.target.value }))}
          />
          <input
            placeholder="Dose"
            className="border rounded px-3 py-2"
            value={newMedication.dose ?? ''}
            onChange={(e) => setNewMedication((m) => ({ ...m, dose: e.target.value }))}
          />
          <input
            type="datetime-local"
            className="border rounded px-3 py-2"
            value={newMedication.takenAt ?? ''}
            onChange={(e) => setNewMedication((m) => ({ ...m, takenAt: e.target.value }))}
          />
          <button className="px-4 py-2 rounded bg-blue-600 text-white" type="button" onClick={addMedication}>
            Add
          </button>
        </div>
        {medications.length > 0 && (
          <ul className="list-disc pl-6 text-sm text-gray-700">
            {medications.map((m, idx) => (
              <li key={idx}>{m.name}{m.dose ? ` - ${m.dose}` : ''}</li>
            ))}
          </ul>
        )}
      </div>

      <div className="flex gap-3">
        <button
          className="rounded bg-blue-600 text-white px-4 py-2 disabled:opacity-60"
          disabled={submitting || !patientId || !onsetAt}
          onClick={submit}
        >
          Save entry
        </button>
        <Link className="rounded border px-4 py-2" href="/">Home</Link>
      </div>

      <div className="mt-8">
        <h2 className="text-xl font-medium mb-2">Recent entries</h2>
        <div className="space-y-2">
          {recent.map((e: RecentEntry) => (
            <div key={e.id} className="rounded border p-3 bg-white">
              <div className="text-sm text-gray-500">{new Date(e.onsetAt).toLocaleString()}</div>
              <div className="text-sm">Symptoms: {symptomList.filter(s => e[s.key]).map(s => s.label).join(', ') || 'None'}</div>
              {e.painPoints?.length ? (
                <div className="text-sm text-gray-600">Pain points: {e.painPoints.length}</div>
              ) : null}
              {e.medications?.length ? (
                <div className="text-sm text-gray-600">Medications: {e.medications.map((m) => m.medication.name).join(', ')}</div>
              ) : null}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
