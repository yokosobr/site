import { Skeleton } from "@/components/Skeletons";

export default function Loading() {
  return (
    <main>
      <div className="hero">
        <div className="skeleton sk-title" />
        <div className="skeleton sk-line" />
      </div>
      <section aria-label="Carregando notícias">
        <h2>📰 Notícias</h2>
        <Skeleton className="sk-line" />
        <Skeleton className="sk-line" />
        <Skeleton className="sk-line short" />
      </section>
    </main>
  );
}
