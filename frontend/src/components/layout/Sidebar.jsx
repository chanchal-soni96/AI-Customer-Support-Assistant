
import { NavLink, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import {
  Headset,
  LayoutDashboard,
  Ticket,
  BookOpen,
  LogOut,
  X,
  LifeBuoy,
} from "lucide-react";
import { logout } from "../../store/slices/authSlice";

const Sidebar = ({ mobileOpen, onClose }) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const navigation = [
    {
      name: "Dashboard",
      path: "/dashboard",
      icon: LayoutDashboard,
    },
    {
      name: "My Tickets",
      path: "/tickets",
      icon: Ticket,
    },
    {
      name: "Knowledge Base",
      path: "/knowledge-base",
      icon: BookOpen,
    },
  ];

  const handleLogout = () => {
    dispatch(logout());
    onClose();
    navigate("/login", { replace: true });
  };

  return (
    <>
      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[260px] flex-col border-r border-slate-800 bg-[#0B1220] transition-transform duration-300 lg:translate-x-0 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Brand */}
        <div className="flex h-[76px] items-center justify-between border-b border-slate-800 px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 shadow-lg shadow-blue-600/20">
              <Headset size={23} className="text-white" />
            </div>

            <div>
              <h1 className="text-base font-bold tracking-tight text-white">
                SupportDesk
              </h1>
              <p className="text-[10px] text-slate-500">
                Customer Support
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-white lg:hidden"
            aria-label="Close sidebar"
          >
            <X size={20} />
          </button>
        </div>

        {/* Navigation */}
        <div className="flex-1 px-4 py-7">
          <p className="mb-4 px-3 text-[10px] font-bold uppercase tracking-[0.16em] text-slate-500">
            Workspace
          </p>

          <nav className="space-y-2">
            {navigation.map((item) => {
              const Icon = item.icon;

              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  onClick={onClose}
                  className={({ isActive }) =>
                    `group flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition-all ${
                      isActive
                        ? "bg-blue-600/15 text-blue-400 ring-1 ring-blue-500/20"
                        : "text-slate-400 hover:bg-slate-800/70 hover:text-white"
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      <Icon
                        size={19}
                        className={
                          isActive
                            ? "text-blue-400"
                            : "text-slate-500 group-hover:text-white"
                        }
                      />
                      {item.name}
                    </>
                  )}
                </NavLink>
              );
            })}
          </nav>
        </div>

        {/* Help section */}
        <div className="mx-4 mb-5 rounded-xl border border-slate-800 bg-slate-900/70 p-4">
          <div className="mb-2 flex items-center gap-2">
            <LifeBuoy size={18} className="text-blue-400" />
            <span className="text-sm font-semibold text-white">
              Need assistance?
            </span>
          </div>

          <p className="text-xs leading-5 text-slate-400">
            Visit your tickets to get help with an issue.
          </p>
        </div>

        {/* Logout */}
        <div className="border-t border-slate-800 p-4">
          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-slate-400 transition hover:bg-red-500/10 hover:text-red-400"
          >
            <LogOut size={19} />
            Sign out
          </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
