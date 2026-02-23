import { Link, useLocation } from "react-router-dom";

const NAV_ITEMS = [
  { to: "/", label: "Dashboard", cls: "bg-slate-600 text-white hover:bg-slate-700" },
  { to: "/trips", label: "Manage Trips", cls: "bg-indigo-600 text-white hover:bg-indigo-700" },
  { to: "/expenses", label: "Manage Expenses", cls: "bg-emerald-600 text-white hover:bg-emerald-700" },
  { to: "/reports", label: "Reports", cls: "bg-amber-600 text-white hover:bg-amber-700" },
];

export default function NavLinks() {
  const { pathname } = useLocation();

  return (
    <div className="flex gap-2">
      {NAV_ITEMS.filter((item) => item.to !== pathname).map((item) => (
        <Link
          key={item.to}
          to={item.to}
          className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors ${item.cls}`}
        >
          {item.label}
        </Link>
      ))}
    </div>
  );
}
