import {
  Ticket,
  Clock3,
  CheckCircle2,
  AlertCircle,
  ArrowUpRight,
  Plus,
  ArrowRight,
  TrendingUp,
  Activity,
} from "lucide-react";
import { Link } from "react-router-dom";

const stats = [
  {
    title: "Total Tickets",
    value: "128",
    change: "All submitted tickets",
    icon: Ticket,
    color: "blue",
    iconBg: "bg-blue-500/10",
    iconColor: "text-blue-400",
  },
  {
    title: "Open Tickets",
    value: "24",
    change: "Awaiting resolution",
    icon: Clock3,
    color: "amber",
    iconBg: "bg-amber-500/10",
    iconColor: "text-amber-400",
  },
  {
    title: "Resolved Tickets",
    value: "96",
    change: "Successfully completed",
    icon: CheckCircle2,
    color: "emerald",
    iconBg: "bg-emerald-500/10",
    iconColor: "text-emerald-400",
  },
  {
    title: "Urgent Tickets",
    value: "8",
    change: "Require attention",
    icon: AlertCircle,
    color: "red",
    iconBg: "bg-red-500/10",
    iconColor: "text-red-400",
  },
];

const recentTickets = [
  {
    id: "#TKT-1024",
    subject: "Unable to access my account",
    category: "Account",
    status: "Open",
    priority: "High",
    date: "Today",
  },
  {
    id: "#TKT-1023",
    subject: "Payment was deducted twice",
    category: "Billing",
    status: "In Progress",
    priority: "Urgent",
    date: "Yesterday",
  },
  {
    id: "#TKT-1022",
    subject: "Need help updating profile",
    category: "Profile",
    status: "Resolved",
    priority: "Low",
    date: "Dec 25",
  },
  {
    id: "#TKT-1021",
    subject: "Unable to download invoice",
    category: "Billing",
    status: "Open",
    priority: "Medium",
    date: "Dec 24",
  },
];

const statusStyles = {
  Open: "bg-blue-500/10 text-blue-400 ring-blue-500/20",
  "In Progress": "bg-amber-500/10 text-amber-400 ring-amber-500/20",
  Resolved: "bg-emerald-500/10 text-emerald-400 ring-emerald-500/20",
};

const priorityStyles = {
  Urgent: "text-red-400",
  High: "text-orange-400",
  Medium: "text-amber-400",
  Low: "text-slate-400",
};

const Dashboard = () => {
  const today = new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date());

  return (
    <div className="mx-auto max-w-7xl space-y-8">
      {/* Page heading */}
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="mb-2 text-sm font-medium text-blue-400">Overview</p>

          <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Dashboard
          </h1>

          <p className="mt-2 text-sm text-slate-400">
            Here's what's happening with your support tickets.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-xs text-slate-500">{today}</span>

          <Link
            to="/tickets"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-500"
          >
            <Plus size={17} />
            New Ticket
          </Link>
        </div>
      </section>

      {/* Statistics */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.title}
              className="group rounded-2xl border border-slate-800 bg-[#111A2D] p-5 transition duration-300 hover:-translate-y-1 hover:border-slate-700 hover:shadow-xl hover:shadow-black/10"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-slate-400">
                  {stat.title}
                </p>

                <div className={`rounded-xl p-2.5 ${stat.iconBg}`}>
                  <Icon size={20} className={stat.iconColor} />
                </div>
              </div>

              <h2 className="mt-5 text-3xl font-bold tracking-tight text-white">
                {stat.value}
              </h2>

              <p className="mt-2 text-xs text-slate-500">{stat.change}</p>
            </div>
          );
        })}
      </section>

      {/* Middle section */}
      <section className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        {/* Ticket overview */}
        <div className="rounded-2xl border border-slate-800 bg-[#111A2D] p-6 xl:col-span-2">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-white">
                Ticket Overview
              </h2>

              <p className="mt-1 text-xs text-slate-500">
                Current distribution of support tickets
              </p>
            </div>

            <Activity size={20} className="text-slate-500" />
          </div>

          <div className="mt-8 space-y-6">
            {[
              {
                label: "Open",
                value: 24,
                percentage: 19,
                color: "bg-blue-500",
                text: "text-blue-400",
              },
              {
                label: "In Progress",
                value: 8,
                percentage: 6,
                color: "bg-amber-500",
                text: "text-amber-400",
              },
              {
                label: "Resolved",
                value: 96,
                percentage: 75,
                color: "bg-emerald-500",
                text: "text-emerald-400",
              },
            ].map((item) => (
              <div key={item.label}>
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-sm text-slate-300">{item.label}</span>

                  <span className={`text-sm font-semibold ${item.text}`}>
                    {item.value} ({item.percentage}%)
                  </span>
                </div>

                <div className="h-2 overflow-hidden rounded-full bg-slate-800">
                  <div
                    className={`h-full rounded-full ${item.color}`}
                    style={{ width: `${item.percentage}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Quick actions */}
        <div className="rounded-2xl border border-slate-800 bg-[#111A2D] p-6">
          <h2 className="text-base font-semibold text-white">Quick Actions</h2>

          <p className="mt-1 text-xs text-slate-500">
            Common support activities
          </p>

          <div className="mt-6 space-y-3">
            <Link
              to="/tickets"
              className="group flex items-center justify-between rounded-xl border border-slate-800 bg-slate-900/60 p-4 transition hover:border-blue-500/40 hover:bg-blue-500/5"
            >
              <div className="flex items-center gap-3">
                <div className="rounded-lg bg-blue-500/10 p-2">
                  <Plus size={18} className="text-blue-400" />
                </div>

                <div>
                  <p className="text-sm font-medium text-white">
                    Create ticket
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    Submit a new issue
                  </p>
                </div>
              </div>

              <ArrowUpRight
                size={17}
                className="text-slate-500 transition group-hover:text-blue-400"
              />
            </Link>

            <Link
              to="/knowledge-base"
              className="group flex items-center justify-between rounded-xl border border-slate-800 bg-slate-900/60 p-4 transition hover:border-blue-500/40 hover:bg-blue-500/5"
            >
              <div className="flex items-center gap-3">
                <div className="rounded-lg bg-emerald-500/10 p-2">
                  <TrendingUp size={18} className="text-emerald-400" />
                </div>

                <div>
                  <p className="text-sm font-medium text-white">
                    Knowledge Base
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    Find helpful resources
                  </p>
                </div>
              </div>

              <ArrowUpRight
                size={17}
                className="text-slate-500 transition group-hover:text-blue-400"
              />
            </Link>
          </div>

          <div className="mt-6 rounded-xl border border-blue-500/20 bg-blue-500/5 p-4">
            <p className="text-sm font-semibold text-blue-300">
              Need assistance?
            </p>

            <p className="mt-1 text-xs leading-5 text-slate-400">
              Create a support ticket and our team will help you.
            </p>
          </div>
        </div>
      </section>

      {/* Recent Tickets */}
      <section className="min-w-0 overflow-hidden rounded-2xl border border-slate-800 bg-[#111A2D]">
        {/* Section Header */}
        <div className="flex items-center justify-between gap-3 border-b border-slate-800 px-4 py-5 sm:px-6">
          <div className="min-w-0">
            <h2 className="text-base font-semibold text-white">
              Recent Tickets
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Latest support requests
            </p>
          </div>

          <Link
            to="/tickets"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-lg px-2 py-2 text-xs font-semibold text-blue-400 transition hover:bg-blue-500/10 hover:text-blue-300 active:scale-95"
          >
            View all
            <ArrowRight size={15} />
          </Link>
        </div>

        {/* Mobile and Tablet Cards */}
        <div className="grid grid-cols-1 gap-3 p-3 sm:grid-cols-2 sm:p-4 lg:hidden">
          {recentTickets.map((ticket) => (
            <article
              key={ticket.id}
              className="ui-card min-w-0 rounded-xl border border-slate-800 bg-[#0E1729] p-4"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-blue-400">
                    {ticket.id}
                  </p>

                  <h3 className="mt-2 break-words text-sm font-semibold leading-5 text-white">
                    {ticket.subject}
                  </h3>
                </div>

                <span
                  className={`shrink-0 rounded-full px-2 py-1 text-[10px] font-medium ring-1 ring-inset ${
                    statusStyles[ticket.status]
                  }`}
                >
                  {ticket.status}
                </span>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3 border-t border-slate-800 pt-3">
                <div>
                  <p className="mb-1 text-[11px] text-slate-500">Category</p>
                  <p className="truncate text-xs text-slate-300">
                    {ticket.category}
                  </p>
                </div>

                <div>
                  <p className="mb-1 text-[11px] text-slate-500">Priority</p>
                  <p
                    className={`text-xs font-semibold ${
                      priorityStyles[ticket.priority]
                    }`}
                  >
                    {ticket.priority}
                  </p>
                </div>

                <div className="col-span-2">
                  <p className="mb-1 text-[11px] text-slate-500">Created</p>
                  <p className="text-xs text-slate-400">{ticket.date}</p>
                </div>
              </div>
            </article>
          ))}
        </div>

        {/* Desktop Table */}
        <div className="hidden overflow-x-auto lg:block">
          <table className="w-full text-left">
            <thead className="bg-slate-900/50">
              <tr className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <th className="px-5 py-4 xl:px-6">Ticket ID</th>
                <th className="px-5 py-4 xl:px-6">Subject</th>
                <th className="px-5 py-4 xl:px-6">Status</th>
                <th className="px-5 py-4 xl:px-6">Priority</th>
                <th className="px-5 py-4 xl:px-6">Created</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-800">
              {recentTickets.map((ticket) => (
                <tr
                  key={ticket.id}
                  className="transition hover:bg-slate-900/40"
                >
                  <td className="whitespace-nowrap px-5 py-4 text-xs font-medium text-blue-400 xl:px-6">
                    {ticket.id}
                  </td>

                  <td className="max-w-[260px] px-5 py-4 xl:px-6">
                    <p className="truncate text-sm font-medium text-white">
                      {ticket.subject}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      {ticket.category}
                    </p>
                  </td>

                  <td className="whitespace-nowrap px-5 py-4 xl:px-6">
                    <span
                      className={`rounded-full px-2.5 py-1 text-[11px] font-medium ring-1 ring-inset ${
                        statusStyles[ticket.status]
                      }`}
                    >
                      {ticket.status}
                    </span>
                  </td>

                  <td
                    className={`whitespace-nowrap px-5 py-4 text-xs font-semibold xl:px-6 ${
                      priorityStyles[ticket.priority]
                    }`}
                  >
                    {ticket.priority}
                  </td>

                  <td className="whitespace-nowrap px-5 py-4 text-xs text-slate-400 xl:px-6">
                    {ticket.date}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Footer */}
        <div className="border-t border-slate-800 px-4 py-3 sm:px-6">
          <p className="text-xs text-slate-500">
            Showing {recentTickets.length} sample tickets
          </p>
        </div>
      </section>
    </div>
  );
};

export default Dashboard;
