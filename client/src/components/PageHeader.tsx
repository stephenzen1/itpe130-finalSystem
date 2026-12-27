import type { ReactNode } from "react";
import { Link } from "react-router";

interface PageHeaderProps {
  title: string;
  meta?: ReactNode; // one short line under the title
  back?: { to: string; label: string }; // link to the parent page
  children?: ReactNode; // action buttons
}

export default function PageHeader({ title, meta, back, children }: PageHeaderProps) {
  return (
    <div className="page-header">
      <div>
        {back && (
          <Link to={back.to} className="back">
            {back.label}
          </Link>
        )}
        <h1>{title}</h1>
        {meta && <p className="meta">{meta}</p>}
      </div>
      {children && <div className="actions">{children}</div>}
    </div>
  );
}
