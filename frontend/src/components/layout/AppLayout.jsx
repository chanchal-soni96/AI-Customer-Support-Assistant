
import { useState } from "react";
import { Outlet } from "react-router-dom";
import Sidebar from "./Sidebar";
import Navbar from "./Navbar";

const AppLayout = () => {
  const [mobileOpen, setMobileOpen] = useState(false);

  const closeSidebar = () => setMobileOpen(false);

  return (
    <div className="min-h-screen bg-[#080D1B]">

      <Sidebar
        mobileOpen={mobileOpen}
        onClose={closeSidebar}
      />

      <div className="min-h-screen lg:pl-[260px]">

        <Navbar onMenuClick={() => setMobileOpen(true)} />

        <main className="min-h-[calc(100vh-76px)] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <Outlet />
        </main>

      </div>
    </div>
  );
};

export default AppLayout;
