import { Link, NavLink, Outlet } from "react-router";

const links = [
  { to: "/", label: "Dashboard" },
  { to: "/books", label: "Books" },
  { to: "/members", label: "Members" },
  { to: "/borrow-records", label: "Borrow Records" },
];

export default function Layout() {
  return (
    <>
      <header className="topbar">
        <div className="container topbar-inner">
          <Link to="/" className="brand">
            Library Borrowing System
          </Link>
          <nav>
            {links.map((link) => (
              <NavLink key={link.to} to={link.to} end={link.to === "/"}>
                {link.label}
              </NavLink>
            ))}
          </nav>
        </div>
      </header>
      <main className="container">
        <Outlet />
      </main>
    </>
  );
}
