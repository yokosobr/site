import { GridSkeleton } from "@/components/Skeletons";

export default function Loading() {
  return (
    <main>
      <div className="hero">
        <div className="skeleton sk-title" />
        <div className="skeleton sk-line" />
      </div>
      <section aria-label="Carregando jogos grátis">
        <h2>🆓 Jogos grátis</h2>
        <GridSkeleton cards={8} />
      </section>
    </main>
  );
}
