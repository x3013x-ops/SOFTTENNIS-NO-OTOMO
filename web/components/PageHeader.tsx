type PageHeaderProps = {
  title: string;
  description?: string;
};

export function PageHeader({ title, description }: PageHeaderProps) {
  return (
    <header className="border-b border-app-border bg-app-surface px-4 py-4">
      <h1 className="text-lg font-bold tracking-tight">{title}</h1>
      {description ? (
        <p className="mt-1 text-sm text-app-text-muted">{description}</p>
      ) : null}
    </header>
  );
}
