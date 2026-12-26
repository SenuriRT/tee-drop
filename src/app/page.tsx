// This file is the "/" route. With no "use client" line, it is a Server Component.
export default function Home() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-10 p-6">
      <h1 className="text-center font-title text-6xl text-tee sm:text-8xl">
        Tee Drop
      </h1>

      <section className="flex flex-col gap-6 border-4 border-frame bg-panel p-8">
        <div className="flex flex-col gap-1">
          <p className="text-label">Step 1</p>
          <p className="text-2xl">Project set up</p>
        </div>
        <div className="flex flex-col gap-1">
          <p className="text-label">Next</p>
          <p className="text-2xl text-gold">Game rules</p>
        </div>
      </section>
    </main>
  );
}
