import { Link, NavLink, Outlet } from "react-router";
import logo from "../logo.svg";

const links = [
  { to: "/", label: "Dashboard" },
  { to: "/books", label: "Books" },
  { to: "/members", label: "Members" },
  { to: "/borrow-records", label: "Borrow records" },
];

// The menu is drawn as a stack of books. NavLink adds the "active" class to
// the current page's link, and the CSS slides that book out of the stack.
export default function Layout() {
  return (
    <div className="layout">
      <header className="sidebar">
        <Link to="/" className="brand">
          <img src={logo} alt="" width="44" height="44" />
          Library Borrowing System
        </Link>
        <nav aria-label="Main">
          {links.map((link) => (
            <NavLink key={link.to} to={link.to} end={link.to === "/"}>
              {link.label}
            </NavLink>
          ))}
        </nav>
      </header>
      <main className="container">
        <Outlet />
      </main>
    </div>
  );
}
