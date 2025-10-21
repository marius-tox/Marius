export default function Home() {
  return (
    <div className="min-h-screen p-6 sm:p-10">
      <header className="max-w-5xl mx-auto flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Onco Care</h1>
        <nav className="flex gap-2">
          <a className="rounded bg-blue-600 text-white px-4 py-2" href="/patient">Patient</a>
          <a className="rounded border px-4 py-2" href="/doctor">Doctor</a>
        </nav>
      </header>
      <main className="max-w-5xl mx-auto mt-8">
        <p className="text-gray-700">
          Patient symptom logging and doctor monitoring across web and mobile.
        </p>
      </main>
    </div>
  );
}
