// Loading skeletons + empty states (v4). Pure markup/CSS, no data fetching,
// so they render instantly while the server sections load.

export function Skeleton({ className = "" }: { className?: string }) {
  return <div className={`skeleton ${className}`} aria-hidden="true" />;
}

export function EmptyState({
  icon,
  title,
  text,
  action,
}: {
  icon: string;
  title: string;
  text: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="empty-state" role="status">
      <span className="empty-icon" aria-hidden="true">{icon}</span>
      <strong>{title}</strong>
      <p className="muted">{text}</p>
      {action}
    </div>
  );
}

export function RankingSkeleton({ rows = 10 }: { rows?: number }) {
  return (
    <div aria-hidden="true">
      <Skeleton className="sk-search" />
      <div className="ranking">
        {Array.from({ length: rows }).map((_, i) => (
          <div key={i} className="sk-row">
            <Skeleton className="sk-rank" />
            <Skeleton className="sk-thumb" />
            <Skeleton className="sk-name" />
            <Skeleton className="sk-num" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function GridSkeleton({ cards = 4 }: { cards?: number }) {
  return (
    <div className="grid" aria-hidden="true">
      {Array.from({ length: cards }).map((_, i) => (
        <div key={i} className="card game-card">
          <Skeleton className="sk-cover" />
          <div className="body">
            <Skeleton className="sk-line" />
            <Skeleton className="sk-line short" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function HeroSkeleton() {
  return (
    <div className="card hero-1" aria-hidden="true">
      <Skeleton className="sk-cover" />
      <div>
        <Skeleton className="sk-line" />
        <Skeleton className="sk-line short" />
        <Skeleton className="sk-line" />
      </div>
    </div>
  );
}
