import { Game } from "@/components/Game";

// This page is still a Server Component. <Game /> is where the browser part begins.
export default function Home() {
  return (
    <main className="h-dvh p-4">
      <Game />
    </main>
  );
}
