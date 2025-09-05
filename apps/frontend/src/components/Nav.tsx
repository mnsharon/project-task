import { Link, useNavigate } from "react-router-dom";
import { clearTokens } from "../lib/auth";

export default function Nav() {
  const nav = useNavigate();
  return (
    <nav className="w-full flex items-center justify-between p-4 border-b bg-white/80 backdrop-blur text-slate-900">
      <Link to="/" className="font-semibold">Waterlily Survey</Link>
      <div className="space-x-3">
        <Link to="/survey" className="text-sm">Survey</Link>
        <Link to="/review" className="text-sm">My Responses</Link>
        <button
          className="text-sm px-3 py-1 rounded bg-gray-100"
          onClick={() => { clearTokens(); nav("/login"); }}
        >
          Logout
        </button>
      </div>
    </nav>
  );
}
