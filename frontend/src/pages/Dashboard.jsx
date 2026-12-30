import { useCallback, useEffect, useState } from "react";
import {
  Ticket,
  Clock3,
  CheckCircle2,
  AlertCircle,
  ArrowUpRight,
  Plus,
  ArrowRight,
  Activity,
  RefreshCw,
  Users,
  UserCheck,
  ShieldCheck,
  LoaderCircle,
  CircleDot,
} from "lucide-react";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";

import dashboardService from "../services/dashboardService";
import ticketService from "../services/ticketService";

const statusStyles = {
  open: "bg-blue-500/10 text-blue-400 ring-blue-500/20",
  in_progress: "bg-amber-500/10 text-amber-400 ring-amber-500/20",
  resolved: "bg-emerald-500/10 text-emerald-400 ring-emerald-500/20",
  closed: "bg-slate-500/10 text-slate-400 ring-slate-500/20",
};

const priorityStyles = {
  urgent: "text-red-400",
  high: "text-orange-400",
  medium: "text-amber-400",
  low: "text-slate-400",
};

const formatLabel = (value = "") =>
  value
    .replaceAll("_", " ")
    .replace(/\b\w/g, (character) => character.toUpperCase());

const formatDate = (value) => {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
};

const getTicketList = (response) => {
  if (Array.isArray(response)) return response;

  if (Array.isArray(response?.tickets)) return response.tickets;
  if (Array.isArray(response?.items)) return response.items;
  if (Array.isArray(response?.results)) return response.results;
  if (Array.isArray(response?.data)) return response.data;

  return [];
};

const Dashboard = () => {
  const user = useSelector((state) => state.auth.user);
  const role = user?.role?.toLowerCase();

  const [dashboardData, setDashboardData] = useState(null);
  const [recentTickets, setRecentTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const today = new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date());

  const loadDashboard = useCallback(async () => {
    await Promise.resolve();

    if (!role) {
      setError("Unable to identify your account role. Please log in again.");
      setLoading(false);
      return;
    }

    try {
      const dashboardPromise = dashboardService.getDashboardByRole(role);

      let ticketsPromise;

      switch (role) {
        case "customer":
          ticketsPromise = ticketService.getMyTickets();
          break;

        case "agent":
          ticketsPromise = ticketService.getAssignedTickets();
          break;

        case "admin":
          ticketsPromise = ticketService.getAllTickets();
          break;

        default:
          throw new Error("Unsupported user role.");
      }

      const [dashboardResult, ticketsResult] = await Promise.all([
        dashboardPromise,
        ticketsPromise,
      ]);

      setDashboardData(dashboardResult);
      setRecentTickets(
        getTicketList(ticketsResult)
          .sort(
            (a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0),
          )
          .slice(0, 5),
      );
    } catch (err) {
      console.error("Dashboard loading failed:", err);

      setError(
        err.response?.data?.detail ||
          err.message ||
          "Unable to load dashboard information.",
      );
    } finally {
      setLoading(false);
    }
  }, [role]);

  useEffect(() => {
    let cancelled = false;

    const fetchDashboard = async () => {
      if (!role) {
        setError("Unable to identify your account role. Please log in again.");
        setLoading(false);
        return;
      }

      try {
        const [dashboardResult, ticketsResult] = await Promise.all([
          dashboardService.getDashboardByRole(role),
          role === "customer"
            ? ticketService.getMyTickets()
            : role === "agent"
              ? ticketService.getAssignedTickets()
              : role === "admin"
                ? ticketService.getAllTickets()
                : Promise.reject(new Error("Unsupported user role.")),
        ]);

        if (cancelled) return;

        setDashboardData(dashboardResult);

        setRecentTickets(
          getTicketList(ticketsResult)
            .sort(
              (a, b) =>
                new Date(b.created_at || 0) - new Date(a.created_at || 0),
            )
            .slice(0, 5),
        );

        setError("");
      } catch (err) {
        if (cancelled) return;

        console.error("Dashboard loading failed:", err);

        setError(
          err.response?.data?.detail ||
            err.message ||
            "Unable to load dashboard information.",
        );
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    fetchDashboard();

    return () => {
      cancelled = true;
    };
  }, [role]);

  const stats = dashboardData?.stats || {
    total_tickets: 0,
    open_tickets: 0,
    in_progress_tickets: 0,
    resolved_tickets: 0,
    closed_tickets: 0,
  };

  const statCards = [
    {
      title: "Total Tickets",
      value: stats.total_tickets,
      description: "All submitted tickets",
      icon: Ticket,
      iconBg: "bg-blue-500/10",
      iconColor: "text-blue-400",
    },
    {
      title: "Open Tickets",
      value: stats.open_tickets,
      description: "Awaiting resolution",
      icon: Clock3,
      iconBg: "bg-amber-500/10",
      iconColor: "text-amber-400",
    },
    {
      title: "In Progress",
      value: stats.in_progress_tickets,
      description: "Currently being handled",
      icon: Activity,
      iconBg: "bg-purple-500/10",
      iconColor: "text-purple-400",
    },
    {
      title: "Resolved Tickets",
      value: stats.resolved_tickets,
      description: "Successfully completed",
      icon: CheckCircle2,
      iconBg: "bg-emerald-500/10",
      iconColor: "text-emerald-400",
    },
    {
      title: "Closed Tickets",
      value: stats.closed_tickets,
      description: "Permanently closed",
      icon: ShieldCheck,
      iconBg: "bg-slate-500/10",
      iconColor: "text-slate-400",
    },
  ];

  const total = Number(stats.total_tickets) || 0;

  const overviewItems = [
    {
      label: "Open",
      value: stats.open_tickets,
      color: "bg-blue-500",
      text: "text-blue-400",
    },
    {
      label: "In Progress",
      value: stats.in_progress_tickets,
      color: "bg-amber-500",
      text: "text-amber-400",
    },
    {
      label: "Resolved",
      value: stats.resolved_tickets,
      color: "bg-emerald-500",
      text: "text-emerald-400",
    },
    {
      label: "Closed",
      value: stats.closed_tickets,
      color: "bg-slate-500",
      text: "text-slate-400",
    },
  ];

  const getDashboardTitle = () => {
    if (role === "admin") return "Administration Overview";
    if (role === "agent") return "Support Workspace";
    return "Your Support Overview";
  };

  const getTicketId = (id) => {
    if (!id) return "—";
    return `#${String(id).slice(0, 8).toUpperCase()}`;
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl space-y-8">
        <div>
          <div className="h-4 w-28 animate-pulse rounded bg-slate-800" />
          <div className="mt-3 h-9 w-52 animate-pulse rounded bg-slate-800" />
          <div className="mt-3 h-4 w-72 max-w-full animate-pulse rounded bg-slate-800" />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
          {Array.from({ length: 5 }).map((_, index) => (
            <div
              key={index}
              className="h-36 animate-pulse rounded-2xl border border-slate-800 bg-[#111A2D]"
            />
          ))}
        </div>

        <div className="h-64 animate-pulse rounded-2xl border border-slate-800 bg-[#111A2D]" />

        <div className="flex items-center justify-center gap-2 text-sm text-slate-500">
          <LoaderCircle size={17} className="animate-spin" />
          Loading dashboard information...
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto flex min-h-[60vh] max-w-7xl items-center justify-center">
        <div className="w-full max-w-md rounded-2xl border border-red-500/20 bg-[#111A2D] p-8 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-red-500/10">
            <AlertCircle size={26} className="text-red-400" />
          </div>

          <h2 className="mt-5 text-lg font-semibold text-white">
            Dashboard unavailable
          </h2>

          <p className="mt-2 text-sm leading-6 text-slate-400">{error}</p>

          <button
            onClick={loadDashboard}
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-500 active:scale-95"
          >
            <RefreshCw size={16} />
            Try again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl space-y-8">
      {/* Header */}
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="mb-2 text-sm font-medium text-blue-400">Overview</p>

          <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Dashboard
          </h1>

          <p className="mt-2 text-sm text-slate-400">
            {getDashboardTitle()} — here's your latest activity.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <span className="text-xs text-slate-500">{today}</span>

          <button
            onClick={() => {
              setLoading(true);
              loadDashboard();
            }}
            title="Refresh dashboard"
            className="rounded-xl border border-slate-700 p-2.5 text-slate-400 transition hover:border-blue-500/40 hover:text-blue-400"
          >
            <RefreshCw size={17} />
          </button>

          {role === "customer" && (
            <Link
              to="/tickets"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-500"
            >
              <Plus size={17} />
              New Ticket
            </Link>
          )}
        </div>
      </section>

      {/* Statistics */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {statCards.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.title}
              className="group rounded-2xl border border-slate-800 bg-[#111A2D] p-5 transition duration-300 hover:-translate-y-1 hover:border-slate-700 hover:shadow-xl hover:shadow-black/10"
            >
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-medium text-slate-400">
                  {stat.title}
                </p>

                <div className={`rounded-xl p-2.5 ${stat.iconBg}`}>
                  <Icon size={20} className={stat.iconColor} />
                </div>
              </div>

              <h2 className="mt-5 text-3xl font-bold tracking-tight text-white">
                {stat.value ?? 0}
              </h2>

              <p className="mt-2 text-xs text-slate-500">{stat.description}</p>
            </div>
          );
        })}
      </section>

      {/* Admin-specific information */}
      {role === "admin" && (
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {[
            {
              title: "Customers",
              value: dashboardData?.total_customers ?? 0,
              icon: Users,
              color: "text-blue-400",
              background: "bg-blue-500/10",
            },
            {
              title: "Support Agents",
              value: dashboardData?.total_agents ?? 0,
              icon: UserCheck,
              color: "text-emerald-400",
              background: "bg-emerald-500/10",
            },
            {
              title: "Administrators",
              value: dashboardData?.total_admins ?? 0,
              icon: ShieldCheck,
              color: "text-purple-400",
              background: "bg-purple-500/10",
            },
          ].map((item) => {
            const Icon = item.icon;

            return (
              <div
                key={item.title}
                className="flex items-center gap-4 rounded-2xl border border-slate-800 bg-[#111A2D] p-5"
              >
                <div className={`rounded-xl p-3 ${item.background}`}>
                  <Icon size={22} className={item.color} />
                </div>

                <div>
                  <p className="text-sm text-slate-400">{item.title}</p>
                  <p className="mt-1 text-2xl font-bold text-white">
                    {item.value}
                  </p>
                </div>
              </div>
            );
          })}
        </section>
      )}

      {/* Ticket overview and quick actions */}
      <section className="grid grid-cols-1 gap-6 xl:grid-cols-3">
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
            {overviewItems.map((item) => {
              const percentage =
                total > 0 ? Math.round((Number(item.value) / total) * 100) : 0;

              return (
                <div key={item.label}>
                  <div className="mb-2 flex items-center justify-between gap-3">
                    <span className="text-sm text-slate-300">{item.label}</span>

                    <span className={`text-sm font-semibold ${item.text}`}>
                      {item.value ?? 0} ({percentage}%)
                    </span>
                  </div>

                  <div className="h-2 overflow-hidden rounded-full bg-slate-800">
                    <div
                      className={`h-full rounded-full transition-all duration-700 ${item.color}`}
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          {total === 0 && (
            <p className="mt-6 text-center text-xs text-slate-500">
              No ticket statistics are available yet.
            </p>
          )}
        </div>

        {/* Quick Actions */}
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
                  <Ticket size={18} className="text-blue-400" />
                </div>

                <div>
                  <p className="text-sm font-medium text-white">
                    {role === "customer" ? "Create ticket" : "Manage tickets"}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    {role === "customer"
                      ? "Submit a new issue"
                      : "View support requests"}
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
                  <Activity size={18} className="text-emerald-400" />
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
              Visit the knowledge base or create a ticket to get help.
            </p>
          </div>
        </div>
      </section>

      {/* Admin agent workload */}
      {role === "admin" && (
        <section className="overflow-hidden rounded-2xl border border-slate-800 bg-[#111A2D]">
          <div className="border-b border-slate-800 px-5 py-5 sm:px-6">
            <h2 className="text-base font-semibold text-white">
              Agent Workload
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Number of tickets assigned to each support agent
            </p>
          </div>

          {dashboardData?.agent_workload?.length > 0 ? (
            <div className="divide-y divide-slate-800">
              {dashboardData.agent_workload.map((agent) => (
                <div
                  key={agent.agent_id}
                  className="flex items-center justify-between gap-4 px-5 py-4 sm:px-6"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-500/10 text-blue-400">
                      <UserCheck size={19} />
                    </div>

                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-white">
                        {agent.agent_name}
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        Support Agent
                      </p>
                    </div>
                  </div>

                  <div className="shrink-0 text-right">
                    <p className="text-lg font-bold text-white">
                      {agent.assigned_tickets}
                    </p>
                    <p className="text-xs text-slate-500">Assigned tickets</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="px-5 py-10 text-center">
              <Users className="mx-auto text-slate-600" size={25} />
              <p className="mt-3 text-sm text-slate-400">
                No agent workload information available.
              </p>
            </div>
          )}
        </section>
      )}

      {/* Recent Tickets */}
      <section className="min-w-0 overflow-hidden rounded-2xl border border-slate-800 bg-[#111A2D]">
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

        {recentTickets.length > 0 ? (
          <>
            {/* Mobile and tablet cards */}
            <div className="grid grid-cols-1 gap-3 p-3 sm:grid-cols-2 sm:p-4 lg:hidden">
              {recentTickets.map((ticket) => {
                const status = ticket.status?.toLowerCase();
                const priority = ticket.priority?.toLowerCase();

                return (
                  <Link
                    key={ticket.id}
                    to={`/tickets/${ticket.id}`}
                    className="ui-card min-w-0 rounded-xl border border-slate-800 bg-[#0E1729] p-4 transition hover:border-blue-500/30"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-blue-400">
                          {getTicketId(ticket.id)}
                        </p>

                        <h3 className="mt-2 break-words text-sm font-semibold leading-5 text-white">
                          {ticket.subject}
                        </h3>
                      </div>

                      <span
                        className={`shrink-0 rounded-full px-2 py-1 text-[10px] font-medium ring-1 ring-inset ${
                          statusStyles[status] || statusStyles.closed
                        }`}
                      >
                        {formatLabel(status)}
                      </span>
                    </div>

                    <div className="mt-4 grid grid-cols-2 gap-3 border-t border-slate-800 pt-3">
                      <div>
                        <p className="mb-1 text-[11px] text-slate-500">
                          Category
                        </p>
                        <p className="truncate text-xs text-slate-300">
                          {ticket.category || "—"}
                        </p>
                      </div>

                      <div>
                        <p className="mb-1 text-[11px] text-slate-500">
                          Priority
                        </p>
                        <p
                          className={`text-xs font-semibold ${
                            priorityStyles[priority] || "text-slate-400"
                          }`}
                        >
                          {formatLabel(priority) || "—"}
                        </p>
                      </div>

                      <div className="col-span-2">
                        <p className="mb-1 text-[11px] text-slate-500">
                          Created
                        </p>
                        <p className="text-xs text-slate-400">
                          {formatDate(ticket.created_at)}
                        </p>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>

            {/* Desktop table */}
            <div className="hidden overflow-x-auto lg:block">
              <table className="w-full text-left">
                <thead className="bg-slate-900/50">
                  <tr className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    <th className="px-5 py-4 xl:px-6">Ticket ID</th>
                    <th className="px-5 py-4 xl:px-6">Subject</th>
                    <th className="px-5 py-4 xl:px-6">Status</th>
                    <th className="px-5 py-4 xl:px-6">Priority</th>
                    <th className="px-5 py-4 xl:px-6">Created</th>
                    <th className="px-5 py-4 xl:px-6">Action</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-800">
                  {recentTickets.map((ticket) => {
                    const status = ticket.status?.toLowerCase();
                    const priority = ticket.priority?.toLowerCase();

                    return (
                      <tr
                        key={ticket.id}
                        className="transition hover:bg-slate-900/40"
                      >
                        <td className="whitespace-nowrap px-5 py-4 text-xs font-medium text-blue-400 xl:px-6">
                          {getTicketId(ticket.id)}
                        </td>

                        <td className="max-w-[260px] px-5 py-4 xl:px-6">
                          <p className="truncate text-sm font-medium text-white">
                            {ticket.subject}
                          </p>
                          <p className="mt-1 text-xs text-slate-500">
                            {ticket.category || "Uncategorized"}
                          </p>
                        </td>

                        <td className="whitespace-nowrap px-5 py-4 xl:px-6">
                          <span
                            className={`rounded-full px-2.5 py-1 text-[11px] font-medium ring-1 ring-inset ${
                              statusStyles[status] || statusStyles.closed
                            }`}
                          >
                            {formatLabel(status)}
                          </span>
                        </td>

                        <td
                          className={`whitespace-nowrap px-5 py-4 text-xs font-semibold xl:px-6 ${
                            priorityStyles[priority] || "text-slate-400"
                          }`}
                        >
                          {formatLabel(priority) || "—"}
                        </td>

                        <td className="whitespace-nowrap px-5 py-4 text-xs text-slate-400 xl:px-6">
                          {formatDate(ticket.created_at)}
                        </td>

                        <td className="whitespace-nowrap px-5 py-4 xl:px-6">
                          <Link
                            to={`/tickets/${ticket.id}`}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-blue-400 transition hover:text-blue-300"
                          >
                            View
                            <ArrowUpRight size={14} />
                          </Link>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </>
        ) : (
          <div className="px-5 py-12 text-center">
            <CircleDot className="mx-auto text-slate-600" size={28} />

            <h3 className="mt-3 text-sm font-semibold text-white">
              No tickets found
            </h3>

            <p className="mt-2 text-xs text-slate-500">
              Your recent support tickets will appear here.
            </p>

            {role === "customer" && (
              <Link
                to="/tickets"
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-blue-500"
              >
                <Plus size={15} />
                Create your first ticket
              </Link>
            )}
          </div>
        )}

        <div className="border-t border-slate-800 px-4 py-3 sm:px-6">
          <p className="text-xs text-slate-500">
            Showing {recentTickets.length} of your latest tickets
          </p>
        </div>
      </section>
    </div>
  );
};

export default Dashboard;
