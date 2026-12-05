import { GridSkeleton, RankingSkeleton } from "@/components/Skeletons";

export default function Loading() {
  return (
    <main>
      <div className="hero">
        <div className="skeleton sk-title" />
        <div className="skeleton sk-line" />
      </div>
      <section aria-label="Carregando jogos em alta">
        <h2>🚀 Jogos em alta no Top 100</h2>
        <GridSkeleton cards={4} />
      </section>
      <section aria-label="Carregando ranking">
        <h2>🏆 Top 100 mais jogados na Steam</h2>
        <RankingSkeleton rows={10} />
      </section>
    </main>
  );
}
