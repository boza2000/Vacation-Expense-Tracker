import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const NAV_ITEMS = [
  { to: "/", label: "Dashboard", cls: "bg-slate-600 text-white hover:bg-slate-700" },
  { to: "/trips", label: "Manage Trips", cls: "bg-indigo-600 text-white hover:bg-indigo-700" },
  { to: "/expenses", label: "Manage Expenses", cls: "bg-emerald-600 text-white hover:bg-emerald-700" },
  { to: "/reports", label: "Reports", cls: "bg-amber-600 text-white hover:bg-amber-700" },
  { to: "/users", label: "Users", cls: "bg-rose-600 text-white hover:bg-rose-700" },
];

export default function NavLinks() {
  const { pathname } = useLocation();
  const { logout, user } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <div className="flex items-center gap-2">
      {NAV_ITEMS.filter((item) => item.to !== pathname).map((item) => (
        <Link
          key={item.to}
          to={item.to}
          className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors ${item.cls}`}
        >
          {item.label}
        </Link>
      ))}
      {user && (
        <span className="text-sm text-gray-500 ml-2">
          {user.username}
        </span>
      )}
      <button
        onClick={handleLogout}
        className="rounded-lg px-4 py-2 text-sm font-medium bg-gray-200 text-gray-700 hover:bg-gray-300 transition-colors cursor-pointer"
      >
        Logout
      </button>
    </div>
  );
}
