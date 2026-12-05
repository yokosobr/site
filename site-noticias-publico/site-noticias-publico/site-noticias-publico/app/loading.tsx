import { GridSkeleton, HeroSkeleton, RankingSkeleton } from "@/components/Skeletons";

export default function Loading() {
  return (
    <main>
      <div className="hero">
        <div className="skeleton sk-title" />
        <div className="skeleton sk-line" />
      </div>
      <HeroSkeleton />
      <section aria-label="Carregando ranking">
        <h2>🏆 Top 25 mais jogados na Steam</h2>
        <RankingSkeleton rows={8} />
      </section>
      <section aria-label="Carregando promoções">
        <h2>💸 Promoções</h2>
        <GridSkeleton cards={4} />
      </section>
    </main>
  );
}
