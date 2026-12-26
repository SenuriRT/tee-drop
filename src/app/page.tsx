import { Game } from "@/components/Game";

// This page is still a Server Component. Only <Game /> runs in the browser.
export default function Home() {
  return (
    <main className="flex h-dvh flex-col items-center gap-4 p-4">
      <h1 className="font-title text-4xl text-tee">Tee Drop</h1>
      <Game />
    </main>
  );
}
