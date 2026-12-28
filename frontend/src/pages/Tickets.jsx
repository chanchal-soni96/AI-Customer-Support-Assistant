
import { useMemo, useState } from "react";
import {
  Search,
  Plus,
  Ticket,
  Clock3,
  CheckCircle2,
  AlertCircle,
  SlidersHorizontal,
  ArrowUpRight,
  CalendarDays,
  Tag,
  FilterX,
} from "lucide-react";
import { Link } from "react-router-dom";

const sampleTickets = [
  {
    id: "TKT-1024",
    subject: "Unable to access my account",
    category: "Account",
    status: "Open",
    priority: "High",
    date: "Dec 27, 2026",
  },
  {
    id: "TKT-1023",
    subject: "Payment was deducted twice",
    category: "Billing",
    status: "In Progress",
    priority: "Urgent",
    date: "Dec 26, 2026",
  },
  {
    id: "TKT-1022",
    subject: "Need help updating profile",
    category: "Profile",
    status: "Resolved",
    priority: "Low",
    date: "Dec 25, 2026",
  },
  {
    id: "TKT-1021",
    subject: "Unable to download invoice",
    category: "Billing",
    status: "Open",
    priority: "Medium",
    date: "Dec 24, 2026",
  },
  {
    id: "TKT-1020",
    subject: "Application loading slowly",
    category: "Technical",
    status: "Closed",
    priority: "Low",
    date: "Dec 23, 2026",
  },
];

const statusStyles = {
  Open: "bg-blue-500/10 text-blue-400 ring-blue-500/20",
  "In Progress": "bg-amber-500/10 text-amber-400 ring-amber-500/20",
  Resolved: "bg-emerald-500/10 text-emerald-400 ring-emerald-500/20",
  Closed: "bg-slate-500/10 text-slate-400 ring-slate-500/20",
};

const priorityStyles = {
  Urgent: "text-red-400",
  High: "text-orange-400",
  Medium: "text-amber-400",
  Low: "text-slate-400",
};

const Tickets = () => {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [priorityFilter, setPriorityFilter] = useState("All");

  const filteredTickets = useMemo(() => {
    return sampleTickets.filter((ticket) => {
      const matchesSearch =
        ticket.subject.toLowerCase().includes(search.toLowerCase()) ||
        ticket.id.toLowerCase().includes(search.toLowerCase());

      const matchesStatus =
        statusFilter === "All" || ticket.status === statusFilter;

      const matchesPriority =
        priorityFilter === "All" || ticket.priority === priorityFilter;

      return matchesSearch && matchesStatus && matchesPriority;
    });
  }, [search, statusFilter, priorityFilter]);

  const statistics = [
    {
      label: "Total Tickets",
      value: sampleTickets.length,
      icon: Ticket,
      color: "text-blue-400",
      bg: "bg-blue-500/10",
    },
    {
      label: "Open",
      value: sampleTickets.filter((t) => t.status === "Open").length,
      icon: Clock3,
      color: "text-amber-400",
      bg: "bg-amber-500/10",
    },
    {
      label: "Resolved",
      value: sampleTickets.filter((t) => t.status === "Resolved").length,
      icon: CheckCircle2,
      color: "text-emerald-400",
      bg: "bg-emerald-500/10",
    },
    {
      label: "Urgent",
      value: sampleTickets.filter((t) => t.priority === "Urgent").length,
      icon: AlertCircle,
      color: "text-red-400",
      bg: "bg-red-500/10",
    },
  ];

  const clearFilters = () => {
    setSearch("");
    setStatusFilter("All");
    setPriorityFilter("All");
  };

  const hasActiveFilters =
    search !== "" || statusFilter !== "All" || priorityFilter !== "All";

  return (
    <div className="mx-auto w-full max-w-7xl space-y-6 pb-8 sm:space-y-7">
      {/* Heading */}
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="min-w-0">
          <p className="mb-2 text-sm font-medium text-blue-400">
            Support Management
          </p>

          <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
            My Tickets
          </h1>

          <p className="mt-2 text-sm leading-6 text-slate-400">
            Track and manage your customer support requests.
          </p>
        </div>

        <button
          type="button"
          disabled
          title="Ticket creation will be enabled after API integration"
          className="inline-flex w-full cursor-not-allowed items-center justify-center gap-2 rounded-xl bg-blue-600/60 px-4 py-3 text-sm font-semibold text-white/70 sm:w-auto sm:py-2.5"
        >
          <Plus size={18} />
          Create Ticket
        </button>
      </section>

      {/* Statistics */}
      <section className="grid grid-cols-2 gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-4">
        {statistics.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.label}
              className="ui-card min-w-0 rounded-2xl border border-slate-800 bg-[#111A2D] p-3 sm:p-5"
            >
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs leading-5 text-slate-400 sm:text-sm">
                  {stat.label}
                </p>

                <div className={`shrink-0 rounded-lg p-2 sm:rounded-xl sm:p-2.5 ${stat.bg}`}>
                  <Icon size={17} className={stat.color} />
                </div>
              </div>

              <p className="mt-3 text-2xl font-bold text-white sm:mt-4 sm:text-3xl">
                {stat.value}
              </p>
            </div>
          );
        })}
      </section>

      {/* Ticket Section */}
      <section className="min-w-0 overflow-hidden rounded-2xl border border-slate-800 bg-[#111A2D]">
        {/* Search and Filters */}
        <div className="border-b border-slate-800 p-4 sm:p-6">
          <div className="flex flex-col justify-between gap-4 xl:flex-row xl:items-center">
            <div>
              <h2 className="text-base font-semibold text-white">
                All Tickets
              </h2>

              <p className="mt-1 text-xs text-slate-500">
                Browse and filter your support requests.
              </p>
            </div>

            <div className="grid w-full grid-cols-1 gap-3 sm:grid-cols-2 xl:w-auto xl:grid-cols-[210px_150px_150px]">
              {/* Search */}
              <div className="relative min-w-0 sm:col-span-2 xl:col-span-1">
                <Search
                  size={17}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
                />

                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search tickets..."
                  className="ui-input h-11 w-full min-w-0 rounded-lg border border-slate-700 bg-[#0B1324] pl-10 pr-3 text-sm text-white outline-none placeholder:text-slate-500"
                />
              </div>

              {/* Status */}
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="ui-input h-11 w-full min-w-0 rounded-lg border border-slate-700 bg-[#0B1324] px-3 text-sm text-slate-300 outline-none"
              >
                <option value="All">All Status</option>
                <option value="Open">Open</option>
                <option value="In Progress">In Progress</option>
                <option value="Resolved">Resolved</option>
                <option value="Closed">Closed</option>
              </select>

              {/* Priority */}
              <select
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value)}
                className="ui-input h-11 w-full min-w-0 rounded-lg border border-slate-700 bg-[#0B1324] px-3 text-sm text-slate-300 outline-none"
              >
                <option value="All">All Priority</option>
                <option value="Urgent">Urgent</option>
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select>
            </div>
          </div>

          {hasActiveFilters && (
            <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs text-slate-500">
                Showing filtered results
              </p>

              <button
                type="button"
                onClick={clearFilters}
                className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium text-blue-400 transition hover:bg-blue-500/10 hover:text-blue-300 active:scale-95"
              >
                <FilterX size={14} />
                Clear filters
              </button>
            </div>
          )}
        </div>

        {/* Mobile and Tablet Ticket Cards */}
        <div className="grid grid-cols-1 gap-3 p-3 sm:grid-cols-2 sm:p-4 lg:hidden">
          {filteredTickets.map((ticket) => (
            <article
              key={ticket.id}
              className="ui-card min-w-0 rounded-xl border border-slate-800 bg-[#0E1729] p-4"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-blue-400">
                    #{ticket.id}
                  </p>

                  <h3 className="mt-2 break-words text-sm font-semibold leading-5 text-white">
                    {ticket.subject}
                  </h3>
                </div>

                <span
                  className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-medium ring-1 ring-inset ${statusStyles[ticket.status]}`}
                >
                  {ticket.status}
                </span>
              </div>

              <div className="my-4 grid grid-cols-2 gap-3 border-y border-slate-800 py-3">
                <div className="min-w-0">
                  <p className="mb-1.5 text-[11px] text-slate-500">
                    Category
                  </p>

                  <p className="flex items-center gap-1.5 truncate text-xs text-slate-300">
                    <Tag size={13} className="shrink-0 text-slate-500" />
                    {ticket.category}
                  </p>
                </div>

                <div>
                  <p className="mb-1.5 text-[11px] text-slate-500">
                    Priority
                  </p>

                  <p className={`text-xs font-semibold ${priorityStyles[ticket.priority]}`}>
                    {ticket.priority}
                  </p>
                </div>

                <div className="col-span-2">
                  <p className="mb-1.5 text-[11px] text-slate-500">
                    Created
                  </p>

                  <p className="flex items-center gap-1.5 text-xs text-slate-400">
                    <CalendarDays size={13} />
                    {ticket.date}
                  </p>
                </div>
              </div>

              <Link
                to={`/tickets/${ticket.id}`}
                className="flex w-full items-center justify-center gap-2 rounded-lg border border-blue-500/20 bg-blue-500/10 px-3 py-2.5 text-xs font-semibold text-blue-400 transition hover:border-blue-500/40 hover:bg-blue-500/20 hover:text-blue-300 active:scale-[0.98]"
              >
                View ticket
                <ArrowUpRight size={14} />
              </Link>
            </article>
          ))}
        </div>

        {/* Desktop Ticket Table */}
        <div className="hidden overflow-x-auto lg:block">
          <table className="w-full text-left">
            <thead className="bg-slate-900/50">
              <tr className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <th className="px-4 py-4 xl:px-6">Ticket</th>
                <th className="px-3 py-4">Category</th>
                <th className="px-3 py-4">Status</th>
                <th className="px-3 py-4">Priority</th>
                <th className="px-3 py-4">Created</th>
                <th className="px-4 py-4 xl:px-6">Action</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-800">
              {filteredTickets.map((ticket) => (
                <tr
                  key={ticket.id}
                  className="transition hover:bg-slate-900/40"
                >
                  <td className="max-w-[260px] px-4 py-4 xl:px-6">
                    <p className="text-xs font-semibold text-blue-400">
                      #{ticket.id}
                    </p>

                    <p className="mt-1 truncate text-sm font-medium text-white">
                      {ticket.subject}
                    </p>
                  </td>

                  <td className="px-3 py-4 text-sm text-slate-400">
                    {ticket.category}
                  </td>

                  <td className="px-3 py-4">
                    <span
                      className={`whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-medium ring-1 ring-inset ${statusStyles[ticket.status]}`}
                    >
                      {ticket.status}
                    </span>
                  </td>

                  <td className={`whitespace-nowrap px-3 py-4 text-xs font-semibold ${priorityStyles[ticket.priority]}`}>
                    {ticket.priority}
                  </td>

                  <td className="whitespace-nowrap px-3 py-4 text-xs text-slate-400">
                    {ticket.date}
                  </td>

                  <td className="px-4 py-4 xl:px-6">
                    <Link
                      to={`/tickets/${ticket.id}`}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-blue-400 transition hover:text-blue-300"
                    >
                      View
                      <ArrowUpRight size={14} />
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Empty State */}
        {filteredTickets.length === 0 && (
          <div className="px-5 py-12 text-center">
            <SlidersHorizontal
              size={30}
              className="mx-auto mb-3 text-slate-600"
            />

            <p className="text-sm font-semibold text-white">
              No tickets found
            </p>

            <p className="mt-1 text-xs text-slate-500">
              Try changing your search or filters.
            </p>

            <button
              type="button"
              onClick={clearFilters}
              className="mt-4 rounded-lg bg-blue-500/10 px-4 py-2 text-xs font-semibold text-blue-400 transition hover:bg-blue-500/20 active:scale-95"
            >
              Clear all filters
            </button>
          </div>
        )}

        {/* Footer */}
        <div className="border-t border-slate-800 px-4 py-4 sm:px-6">
          <p className="text-xs text-slate-500">
            Showing {filteredTickets.length} of {sampleTickets.length} sample
            tickets
          </p>
        </div>
      </section>
    </div>
  );
};

export default Tickets;
