
import { useSelector } from "react-redux";
import {
  Menu,
  Bell,
  Search,
  ChevronDown,
  UserRound,
} from "lucide-react";

const Navbar = ({ onMenuClick }) => {
  const { user } = useSelector((state) => state.auth);

  const fullName = user?.full_name || "User";
  const initial = fullName.charAt(0).toUpperCase();

  return (
    <header className="sticky top-0 z-30 flex h-[76px] items-center justify-between border-b border-slate-800 bg-[#0B1220]/95 px-4 backdrop-blur-xl sm:px-6 lg:px-8">

      {/* Left */}
      <div className="flex items-center gap-4">
        <button
          onClick={onMenuClick}
          aria-label="Open navigation"
          className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-800 hover:text-white lg:hidden"
        >
          <Menu size={22} />
        </button>

        <div>
          <h2 className="text-sm font-semibold text-white sm:text-base">
            Workspace
          </h2>
          <p className="hidden text-xs text-slate-500 sm:block">
            Manage your customer support activity
          </p>
        </div>
      </div>

      {/* Right */}
      <div className="flex items-center gap-3 sm:gap-5">

        <button
          aria-label="Search"
          className="hidden rounded-lg p-2.5 text-slate-400 transition hover:bg-slate-800 hover:text-white sm:block"
        >
          <Search size={19} />
        </button>

        <button
          aria-label="Notifications"
          className="relative rounded-lg p-2 text-slate-400 transition hover:bg-slate-800 hover:text-white"
        >
          <Bell size={20} />
          <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-blue-500 ring-2 ring-[#0B1220]" />
        </button>

        <div className="h-8 w-px bg-slate-800" />

        <button className="flex items-center gap-2 rounded-xl p-1.5 transition hover:bg-slate-800">
          <div className="flex h-9 w-9 items-center justify-center rounded-full border border-blue-500/30 bg-blue-500/15 text-sm font-bold text-blue-400">
            {user?.full_name ? initial : <UserRound size={17} />}
          </div>

          <div className="hidden text-left sm:block">
            <p className="max-w-32 truncate text-xs font-semibold text-white">
              {fullName}
            </p>
            <p className="text-[10px] text-slate-500">
              {user?.role || "Customer"}
            </p>
          </div>

          <ChevronDown
            size={15}
            className="hidden text-slate-500 sm:block"
          />
        </button>
      </div>
    </header>
  );
};

export default Navbar;
