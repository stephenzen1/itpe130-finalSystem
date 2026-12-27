import type { ReactNode } from "react";

interface PageHeaderProps {
  title: string;
  children?: ReactNode; // action buttons
}

export default function PageHeader({ title, children }: PageHeaderProps) {
  return (
    <div className="page-header">
      <h1>{title}</h1>
      {children && <div className="actions">{children}</div>}
    </div>
  );
}
