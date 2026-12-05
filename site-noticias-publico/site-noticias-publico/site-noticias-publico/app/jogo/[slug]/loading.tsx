import { HeroSkeleton, Skeleton } from "@/components/Skeletons";

export default function Loading() {
  return (
    <main>
      <div className="hero">
        <div className="skeleton sk-title" />
        <div className="skeleton sk-line" />
      </div>
      <HeroSkeleton />
      <section aria-label="Carregando gráfico">
        <h2>📈 Jogadores ao longo do tempo</h2>
        <Skeleton className="sk-chart" />
      </section>
    </main>
  );
}
