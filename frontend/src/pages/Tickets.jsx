
import { useEffect, useMemo, useState } from "react";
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
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  X,
  Send,
} from "lucide-react";

import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";

import {
  fetchTickets,
  createTicket,
} from "../store/slices/ticketSlice";

import notifications from "../utils/notifications";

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
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");

const formatDate = (value) => {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
};

const Tickets = () => {
  const dispatch = useDispatch();

  const {
    tickets,
    pagination,
    loading,
    actionLoading,
    error,
  } = useSelector((state) => state.tickets);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [priorityFilter, setPriorityFilter] = useState("All");
  const [page, setPage] = useState(1);

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [formError, setFormError] = useState("");

  const [formData, setFormData] = useState({
    subject: "",
    description: "",
    category: "",
  });

  // Fetch tickets from the backend.
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      dispatch(
        fetchTickets({
          search,
          status: statusFilter === "All" ? undefined : statusFilter,
          priority:
            priorityFilter === "All" ? undefined : priorityFilter,
          page,
          page_size: 10,
        })
      );
    }, 350);

    return () => clearTimeout(timeoutId);
  }, [dispatch, search, statusFilter, priorityFilter, page]);

  // Statistics for the currently loaded page.
  const statistics = useMemo(
    () => [
      {
        label: "Total Tickets",
        value: pagination.total,
        icon: Ticket,
        color: "text-blue-400",
        bg: "bg-blue-500/10",
      },
      {
        label: "Open",
        value: tickets.filter((ticket) => ticket.status === "open").length,
        icon: Clock3,
        color: "text-amber-400",
        bg: "bg-amber-500/10",
      },
      {
        label: "Resolved",
        value: tickets.filter(
          (ticket) => ticket.status === "resolved"
        ).length,
        icon: CheckCircle2,
        color: "text-emerald-400",
        bg: "bg-emerald-500/10",
      },
      {
        label: "Urgent",
        value: tickets.filter(
          (ticket) => ticket.priority === "urgent"
        ).length,
        icon: AlertCircle,
        color: "text-red-400",
        bg: "bg-red-500/10",
      },
    ],
    [tickets, pagination.total]
  );

  const clearFilters = () => {
    setSearch("");
    setStatusFilter("All");
    setPriorityFilter("All");
    setPage(1);
  };

  const hasActiveFilters =
    search !== "" ||
    statusFilter !== "All" ||
    priorityFilter !== "All";

  const handleRefresh = () => {
    dispatch(
      fetchTickets({
        search,
        status: statusFilter === "All" ? undefined : statusFilter,
        priority:
          priorityFilter === "All" ? undefined : priorityFilter,
        page,
        page_size: 10,
      })
    );
  };

  const closeCreateModal = () => {
    if (actionLoading) return;

    setIsCreateModalOpen(false);
    setFormError("");

    setFormData({
      subject: "",
      description: "",
      category: "",
    });
  };

  const handleCreateTicket = async (event) => {
    event.preventDefault();
    setFormError("");

    const subject = formData.subject.trim();
    const description = formData.description.trim();
    const category = formData.category.trim();

    if (subject.length < 5) {
      setFormError("Subject must contain at least 5 characters.");
      return;
    }

    if (subject.length > 200) {
      setFormError("Subject cannot exceed 200 characters.");
      return;
    }

    if (description.length < 10) {
      setFormError("Description must contain at least 10 characters.");
      return;
    }

    if (category.length < 2 || category.length > 100) {
      setFormError("Please enter a valid category.");
      return;
    }

    try {
      await dispatch(
        createTicket({
          subject,
          description,
          category,
        })
      ).unwrap();

      notifications.success("Ticket created successfully!");

      setIsCreateModalOpen(false);

      setFormData({
        subject: "",
        description: "",
        category: "",
      });

      setPage(1);
      setSearch("");
      setStatusFilter("All");
      setPriorityFilter("All");

      dispatch(
        fetchTickets({
          page: 1,
          page_size: 10,
        })
      );
    } catch (requestError) {
      const message =
        typeof requestError === "string"
          ? requestError
          : "Unable to create ticket. Please try again.";

      setFormError(message);
      notifications.error(message);
    }
  };

  const renderTicketCard = (ticket) => (
    <article
      key={ticket.id}
      className="ui-card min-w-0 rounded-xl border border-slate-800 bg-[#0E1729] p-4"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="break-all text-[11px] font-semibold text-blue-400">
            #{ticket.id}
          </p>

          <h3 className="mt-2 break-words text-sm font-semibold leading-5 text-white">
            {ticket.subject}
          </h3>
        </div>

        <span
          className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-medium ring-1 ring-inset ${
            statusStyles[ticket.status] || statusStyles.open
          }`}
        >
          {formatLabel(ticket.status)}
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

          <p
            className={`text-xs font-semibold ${
              priorityStyles[ticket.priority] ||
              priorityStyles.medium
            }`}
          >
            {formatLabel(ticket.priority)}
          </p>
        </div>

        <div className="col-span-2">
          <p className="mb-1.5 text-[11px] text-slate-500">
            Created
          </p>

          <p className="flex items-center gap-1.5 text-xs text-slate-400">
            <CalendarDays size={13} />
            {formatDate(ticket.created_at)}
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
  );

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
          onClick={() => {
            setFormError("");
            setIsCreateModalOpen(true);
          }}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-500 active:scale-95 sm:w-auto sm:py-2.5"
        >
          <Plus size={18} />
          Create Ticket
        </button>
      </section>

      {/* Statistics */}
      <section className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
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

                <div
                  className={`shrink-0 rounded-lg p-2 sm:rounded-xl sm:p-2.5 ${stat.bg}`}
                >
                  <Icon size={17} className={stat.color} />
                </div>
              </div>

              <p className="mt-3 text-2xl font-bold text-white sm:mt-4 sm:text-3xl">
                {stat.value}
              </p>

              {stat.label !== "Total Tickets" && (
                <p className="mt-1 text-[10px] text-slate-500">
                  On this page
                </p>
              )}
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
              <div className="relative min-w-0 sm:col-span-2 xl:col-span-1">
                <Search
                  size={17}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
                />

                <input
                  type="search"
                  value={search}
                  onChange={(event) => {
                    setSearch(event.target.value);
                    setPage(1);
                  }}
                  placeholder="Search tickets..."
                  className="ui-input h-11 w-full min-w-0 rounded-lg border border-slate-700 bg-[#0B1324] pl-10 pr-3 text-sm text-white outline-none placeholder:text-slate-500"
                />
              </div>

              <select
                value={statusFilter}
                onChange={(event) => {
                  setStatusFilter(event.target.value);
                  setPage(1);
                }}
                className="ui-input h-11 w-full min-w-0 rounded-lg border border-slate-700 bg-[#0B1324] px-3 text-sm text-slate-300 outline-none"
              >
                <option value="All">All Status</option>
                <option value="open">Open</option>
                <option value="in_progress">In Progress</option>
                <option value="resolved">Resolved</option>
                <option value="closed">Closed</option>
              </select>

              <select
                value={priorityFilter}
                onChange={(event) => {
                  setPriorityFilter(event.target.value);
                  setPage(1);
                }}
                className="ui-input h-11 w-full min-w-0 rounded-lg border border-slate-700 bg-[#0B1324] px-3 text-sm text-slate-300 outline-none"
              >
                <option value="All">All Priority</option>
                <option value="urgent">Urgent</option>
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
            {hasActiveFilters ? (
              <>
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
              </>
            ) : (
              <p className="text-xs text-slate-500">
                {pagination.total} ticket(s) found
              </p>
            )}

            <button
              type="button"
              onClick={() => {
                dispatch(
                  fetchTickets({
                    search,
                    status:
                      statusFilter === "All"
                        ? undefined
                        : statusFilter,
                    priority:
                      priorityFilter === "All"
                        ? undefined
                        : priorityFilter,
                    page,
                    page_size: 10,
                  })
                );
              }}
              disabled={loading}
              className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium text-slate-400 transition hover:bg-slate-800 hover:text-white disabled:opacity-50"
            >
              <RefreshCw
                size={13}
                className={loading ? "animate-spin" : ""}
              />
              Refresh
            </button>
          </div>
        </div>

        {/* Loading */}
        {loading && (
          <div className="space-y-3 p-4" aria-live="polite">
            <p className="text-xs text-slate-400">
              Loading tickets...
            </p>

            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="h-20 animate-pulse rounded-xl border border-slate-800 bg-slate-800/40"
              />
            ))}
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="px-5 py-12 text-center">
            <AlertCircle
              size={30}
              className="mx-auto mb-3 text-red-400"
            />

            <p className="text-sm font-semibold text-white">
              Unable to load tickets
            </p>

            <p className="mt-2 break-words text-xs text-slate-400">
              {typeof error === "string"
                ? error
                : "Something went wrong while fetching tickets."}
            </p>

            <button
              type="button"
              onClick={handleRefresh}
              className="mt-4 inline-flex items-center gap-2 rounded-lg bg-blue-500/10 px-4 py-2 text-xs font-semibold text-blue-400 transition hover:bg-blue-500/20"
            >
              <RefreshCw size={13} />
              Try again
            </button>
          </div>
        )}

        {/* Ticket Results */}
        {!loading && !error && tickets.length > 0 && (
          <>
            <div className="grid grid-cols-1 gap-3 p-3 sm:grid-cols-2 sm:p-4 lg:hidden">
              {tickets.map(renderTicketCard)}
            </div>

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
                  {tickets.map((ticket) => (
                    <tr
                      key={ticket.id}
                      className="transition hover:bg-slate-900/40"
                    >
                      <td className="max-w-[260px] px-4 py-4 xl:px-6">
                        <p className="break-all text-[11px] font-semibold text-blue-400">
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
                          className={`whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-medium ring-1 ring-inset ${
                            statusStyles[ticket.status] || statusStyles.open
                          }`}
                        >
                          {formatLabel(ticket.status)}
                        </span>
                      </td>

                      <td
                        className={`whitespace-nowrap px-3 py-4 text-xs font-semibold ${
                          priorityStyles[ticket.priority] ||
                          priorityStyles.medium
                        }`}
                      >
                        {formatLabel(ticket.priority)}
                      </td>

                      <td className="whitespace-nowrap px-3 py-4 text-xs text-slate-400">
                        {formatDate(ticket.created_at)}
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
          </>
        )}

        {/* Empty State */}
        {!loading && !error && tickets.length === 0 && (
          <div className="px-5 py-12 text-center">
            <SlidersHorizontal
              size={30}
              className="mx-auto mb-3 text-slate-600"
            />

            <p className="text-sm font-semibold text-white">
              {hasActiveFilters ? "No tickets found" : "No tickets yet"}
            </p>

            <p className="mt-1 text-xs text-slate-500">
              {hasActiveFilters
                ? "Try changing your search or filters."
                : "Your support tickets will appear here."}
            </p>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="mt-4 rounded-lg bg-blue-500/10 px-4 py-2 text-xs font-semibold text-blue-400 transition hover:bg-blue-500/20"
              >
                Clear all filters
              </button>
            )}
          </div>
        )}

        {/* Pagination */}
        {!loading && !error && pagination.total > 0 && (
          <div className="flex flex-col gap-3 border-t border-slate-800 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <p className="text-xs text-slate-500">
              Showing page {pagination.page} of {pagination.total_pages}
              {" · "}
              {pagination.total} total tickets
            </p>

            <div className="flex items-center justify-between gap-3 sm:justify-end">
              <button
                type="button"
                disabled={page <= 1 || loading}
                onClick={() => setPage((current) => current - 1)}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-700 px-3 py-2 text-xs font-medium text-slate-300 transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronLeft size={14} />
                Previous
              </button>

              <span className="text-xs text-slate-400">
                {pagination.page} / {pagination.total_pages}
              </span>

              <button
                type="button"
                disabled={
                  page >= pagination.total_pages || loading
                }
                onClick={() => setPage((current) => current + 1)}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-700 px-3 py-2 text-xs font-medium text-slate-300 transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next
                <ChevronRight size={14} />
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Create Ticket Modal */}
      {isCreateModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/70 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              closeCreateModal();
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="create-ticket-title"
            className="my-auto w-full max-w-xl overflow-hidden rounded-2xl border border-slate-700 bg-[#111A2D] shadow-2xl"
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-slate-800 px-5 py-4 sm:px-6">
              <div>
                <h2
                  id="create-ticket-title"
                  className="text-lg font-bold text-white"
                >
                  Create New Ticket
                </h2>

                <p className="mt-1 text-xs text-slate-400">
                  Tell us about the issue you're experiencing.
                </p>
              </div>

              <button
                type="button"
                onClick={closeCreateModal}
                disabled={actionLoading}
                aria-label="Close modal"
                className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-800 hover:text-white disabled:opacity-50"
              >
                <X size={19} />
              </button>
            </div>

            {/* Modal Form */}
            <form
              onSubmit={handleCreateTicket}
              className="space-y-5 p-5 sm:p-6"
            >
              <div>
                <label
                  htmlFor="ticket-subject"
                  className="mb-2 block text-sm font-medium text-slate-300"
                >
                  Ticket subject
                </label>

                <input
                  id="ticket-subject"
                  type="text"
                  required
                  minLength={5}
                  maxLength={200}
                  value={formData.subject}
                  onChange={(event) =>
                    setFormData((current) => ({
                      ...current,
                      subject: event.target.value,
                    }))
                  }
                  placeholder="Briefly describe your issue"
                  className="ui-input h-11 w-full rounded-lg border border-slate-700 bg-[#0B1324] px-3 text-sm text-white outline-none placeholder:text-slate-500"
                />

                <p className="mt-1 text-[11px] text-slate-500">
                  Minimum 5 characters.
                </p>
              </div>

              <div>
                <label
                  htmlFor="ticket-category"
                  className="mb-2 block text-sm font-medium text-slate-300"
                >
                  Category
                </label>

                <input
                  id="ticket-category"
                  type="text"
                  required
                  minLength={2}
                  maxLength={100}
                  value={formData.category}
                  onChange={(event) =>
                    setFormData((current) => ({
                      ...current,
                      category: event.target.value,
                    }))
                  }
                  placeholder="e.g. Billing, Account, Technical"
                  className="ui-input h-11 w-full rounded-lg border border-slate-700 bg-[#0B1324] px-3 text-sm text-white outline-none placeholder:text-slate-500"
                />
              </div>

              <div>
                <label
                  htmlFor="ticket-description"
                  className="mb-2 block text-sm font-medium text-slate-300"
                >
                  Description
                </label>

                <textarea
                  id="ticket-description"
                  required
                  minLength={10}
                  rows={5}
                  value={formData.description}
                  onChange={(event) =>
                    setFormData((current) => ({
                      ...current,
                      description: event.target.value,
                    }))
                  }
                  placeholder="Explain the issue in detail so our support team can help you..."
                  className="ui-input w-full resize-y rounded-lg border border-slate-700 bg-[#0B1324] px-3 py-3 text-sm leading-6 text-white outline-none placeholder:text-slate-500"
                />

                <p className="mt-1 text-[11px] text-slate-500">
                  Minimum 10 characters.
                </p>
              </div>

              {formError && (
                <div
                  role="alert"
                  className="rounded-lg border border-red-500/20 bg-red-500/10 px-3 py-3 text-xs text-red-400"
                >
                  {formError}
                </div>
              )}

              <div className="flex flex-col-reverse gap-3 border-t border-slate-800 pt-5 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={closeCreateModal}
                  disabled={actionLoading}
                  className="rounded-lg border border-slate-700 px-5 py-2.5 text-sm font-medium text-slate-300 transition hover:bg-slate-800 disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={actionLoading}
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-500 active:scale-95 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {actionLoading ? (
                    <>
                      <RefreshCw size={15} className="animate-spin" />
                      Creating...
                    </>
                  ) : (
                    <>
                      <Send size={15} />
                      Submit Ticket
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Tickets;
