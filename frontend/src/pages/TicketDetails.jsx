import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  ArrowLeft,
  Bot,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Loader2,
  MessageCircle,
  Send,
  Sparkles,
  Ticket,
  UserRound,
  AlertCircle,
  RefreshCw,
  Copy,
  UserCheck,
} from "lucide-react";
import toast from "react-hot-toast";
import api from "../services/api";
import {
  fetchTicketById,
  fetchTicketMessages,
  sendTicketMessage,
  generateAIResponse,
  assignTicket,
  updateTicket,
  clearSelectedTicket,
  clearAIDraft,
} from "../store/slices/ticketSlice";

const statusStyles = {
  open: "bg-blue-500/10 text-blue-400 border-blue-500/20",
  in_progress: "bg-amber-500/10 text-amber-400 border-amber-500/20",
  resolved: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
  closed: "bg-slate-500/10 text-slate-400 border-slate-500/20",
};

const priorityStyles = {
  low: "bg-slate-500/10 text-slate-400",
  medium: "bg-blue-500/10 text-blue-400",
  high: "bg-orange-500/10 text-orange-400",
  urgent: "bg-red-500/10 text-red-400",
};

const formatDate = (date) => {
  if (!date) return "Not available";

  return new Date(date).toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });
};

const formatLabel = (value) => {
  if (!value) return "Unknown";

  return value
    .replaceAll("_", " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
};

const TicketDetails = () => {
  const { ticketId } = useParams();
  const dispatch = useDispatch();

  const {
    selectedTicket,
    detailsLoading,
    detailsError,
    messages,
    messagesLoading,
    messageSending,
    messagesError,
    aiDraft,
    aiDraftLoading,
    aiDraftError,
  } = useSelector((state) => state.tickets);

  const currentUser = useSelector((state) => state.auth.user);

  const [reply, setReply] = useState("");
  const [ticketUpdateLoading, setTicketUpdateLoading] = useState(false);
  const [agents, setAgents] = useState([]);
  const [agentsLoading, setAgentsLoading] = useState(false);
  const [assignmentLoading, setAssignmentLoading] = useState(false);
  const userId = currentUser?.id;
  const userRole = currentUser?.role?.toLowerCase();
  const isAdmin = userRole === "admin";
  const isAgent = userRole === "agent";
  const isClosed = selectedTicket?.status === "closed";

  useEffect(() => {
    if (!ticketId) return;

    dispatch(fetchTicketById(ticketId));
    dispatch(fetchTicketMessages(ticketId));

    return () => {
      dispatch(clearSelectedTicket());
    };
  }, [dispatch, ticketId]);

  useEffect(() => {
    if (!isAdmin) return;

    let isMounted = true;

    const fetchAgents = async () => {
      try {
        setAgentsLoading(true);
        const response = await api.get("/api/v1/tickets/admin/agents");

        if (isMounted) {
          setAgents(Array.isArray(response.data) ? response.data : []);
        }
      } catch (error) {
        if (isMounted) {
          toast.error(
            error.response?.data?.detail || "Unable to load available agents.",
          );
        }
      } finally {
        if (isMounted) setAgentsLoading(false);
      }
    };

    fetchAgents();

    return () => {
      isMounted = false;
    };
  }, [isAdmin]);

  const handleAssignAgent = async (agentId) => {
    if (!agentId || assignmentLoading) return;

    try {
      setAssignmentLoading(true);
      await dispatch(assignTicket({ ticketId, agentId })).unwrap();
      toast.success("Ticket assigned successfully.");
    } catch (error) {
      toast.error(
        typeof error === "string"
          ? error
          : error?.detail || "Unable to assign ticket.",
      );
    } finally {
      setAssignmentLoading(false);
    }
  };

  const handleUpdateTicketField = async (field, value) => {
    if (!isAdmin || !selectedTicket || ticketUpdateLoading) return;

    if (selectedTicket[field] === value) return;

    try {
      setTicketUpdateLoading(true);

      await dispatch(
        updateTicket({
          ticketId,
          updateData: {
            [field]: value,
          },
        }),
      ).unwrap();

      toast.success(`${formatLabel(field)} updated successfully.`);
    } catch (error) {
      toast.error(
        typeof error === "string"
          ? error
          : error?.detail || `Unable to update ${field}.`,
      );
    } finally {
      setTicketUpdateLoading(false);
    }
  };

  const handleSendMessage = async (event) => {
    event.preventDefault();

    const messageBody = reply.trim();

    if (!messageBody) {
      toast.error("Please enter a message.");
      return;
    }

    if (isClosed) {
      toast.error("You cannot reply to a closed ticket.");
      return;
    }

    try {
      await dispatch(
        sendTicketMessage({
          ticketId,
          body: messageBody,
        }),
      ).unwrap();

      setReply("");
      toast.success("Message sent successfully.");
    } catch (error) {
      toast.error(
        typeof error === "string" ? error : "Unable to send message.",
      );
    }
  };

  const handleGenerateAI = async () => {
    try {
      await dispatch(generateAIResponse(ticketId)).unwrap();
      toast.success("AI response draft generated.");
    } catch (error) {
      toast.error(
        typeof error === "string" ? error : "Unable to generate AI response.",
      );
    }
  };

  const handleUseDraft = () => {
    if (!aiDraft) return;

    setReply(aiDraft);
    toast.success("AI draft added to your reply.");
  };

  const handleCopyDraft = async () => {
    if (!aiDraft) return;

    try {
      await navigator.clipboard.writeText(aiDraft);
      toast.success("Draft copied to clipboard.");
    } catch {
      toast.error("Unable to copy draft.");
    }
  };

  if (detailsLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-8 w-8 animate-spin text-indigo-400" />
          <p className="text-sm text-slate-400">Loading ticket details...</p>
        </div>
      </div>
    );
  }

  if (detailsError || !selectedTicket) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center px-4">
        <div className="w-full max-w-md rounded-2xl border border-white/10 bg-slate-900 p-8 text-center">
          <AlertCircle className="mx-auto mb-4 h-10 w-10 text-red-400" />

          <h2 className="text-xl font-semibold text-white">
            Unable to load ticket
          </h2>

          <p className="mt-2 text-sm text-slate-400">
            {detailsError || "The requested ticket could not be found."}
          </p>

          <Link
            to="/tickets"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-medium text-white transition hover:bg-indigo-500"
          >
            <ArrowLeft size={16} />
            Back to Tickets
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-7xl space-y-6 pb-10">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Link
            to="/tickets"
            className="mb-4 inline-flex items-center gap-2 text-sm text-slate-400 transition hover:text-white"
          >
            <ArrowLeft size={16} />
            Back to Tickets
          </Link>

          <div className="flex flex-wrap items-center gap-3">
            <div className="rounded-xl border border-indigo-500/20 bg-indigo-500/10 p-3">
              <Ticket className="h-6 w-6 text-indigo-400" />
            </div>

            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
                Ticket Details
              </p>

              <h1 className="mt-1 text-xl font-bold text-white sm:text-2xl">
                {selectedTicket.subject}
              </h1>

              <p className="mt-1 break-all text-xs text-slate-500">
                ID: {selectedTicket.id}
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <span
            className={`rounded-full border px-3 py-1.5 text-xs font-semibold ${
              statusStyles[selectedTicket.status] || statusStyles.open
            }`}
          >
            {formatLabel(selectedTicket.status)}
          </span>

          <span
            className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
              priorityStyles[selectedTicket.priority] || priorityStyles.medium
            }`}
          >
            {formatLabel(selectedTicket.priority)} Priority
          </span>
        </div>
      </div>

      {/* Main Layout */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
        {/* Conversation */}
        <section className="min-w-0 overflow-hidden rounded-2xl border border-white/10 bg-slate-900/70 shadow-xl shadow-black/10">
          <div className="flex items-center justify-between border-b border-white/10 px-5 py-4 sm:px-6">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-indigo-500/10 p-2.5">
                <MessageCircle className="h-5 w-5 text-indigo-400" />
              </div>

              <div>
                <h2 className="font-semibold text-white">Conversation</h2>
                <p className="text-xs text-slate-500">
                  Ticket communication history
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => dispatch(fetchTicketMessages(ticketId))}
              disabled={messagesLoading}
              title="Refresh conversation"
              className="rounded-lg border border-white/10 p-2 text-slate-400 transition hover:bg-white/5 hover:text-white disabled:opacity-50"
            >
              <RefreshCw
                size={16}
                className={messagesLoading ? "animate-spin" : ""}
              />
            </button>
          </div>

          {/* Ticket Description */}
          <div className="border-b border-white/10 bg-slate-950/40 p-5 sm:p-6">
            <div className="mb-3 flex items-center gap-2">
              <UserRound size={16} className="text-indigo-400" />
              <span className="text-sm font-semibold text-slate-200">
                Original Ticket Description
              </span>
            </div>

            <p className="whitespace-pre-wrap break-words text-sm leading-7 text-slate-400">
              {selectedTicket.description}
            </p>
          </div>

          {/* Messages */}
          <div className="min-h-[300px] space-y-5 p-5 sm:p-6">
            <div className="flex items-center gap-3">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Messages
              </span>
              <div className="h-px flex-1 bg-white/10" />
              <span className="text-xs text-slate-500">
                {messages.length} total
              </span>
            </div>

            {messagesLoading && messages.length === 0 ? (
              <div className="flex justify-center py-12">
                <Loader2 className="h-6 w-6 animate-spin text-indigo-400" />
              </div>
            ) : messagesError ? (
              <div className="rounded-xl border border-red-500/20 bg-red-500/5 p-4 text-sm text-red-300">
                <p>{messagesError}</p>
                <button
                  type="button"
                  onClick={() => dispatch(fetchTicketMessages(ticketId))}
                  className="mt-3 font-semibold underline underline-offset-4"
                >
                  Try again
                </button>
              </div>
            ) : messages.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <div className="mb-3 rounded-2xl bg-slate-800 p-4">
                  <MessageCircle className="h-7 w-7 text-slate-500" />
                </div>

                <p className="font-medium text-slate-300">No messages yet</p>

                <p className="mt-1 text-sm text-slate-500">
                  Messages sent about this ticket will appear here.
                </p>
              </div>
            ) : (
              messages.map((message) => {
                const isMine = message.sender_id === userId;

                return (
                  <div
                    key={message.id}
                    className={`flex ${
                      isMine ? "justify-end" : "justify-start"
                    }`}
                  >
                    <div
                      className={`max-w-[90%] min-w-0 sm:max-w-[80%] ${
                        isMine ? "items-end" : "items-start"
                      } flex flex-col`}
                    >
                      <div className="mb-1.5 flex items-center gap-2 text-xs text-slate-500">
                        <span>{isMine ? "You" : "Other participant"}</span>
                        <span>·</span>
                        <span>{formatDate(message.created_at)}</span>
                      </div>

                      <div
                        className={`rounded-2xl px-4 py-3 text-sm leading-6 ${
                          isMine
                            ? "rounded-tr-sm bg-indigo-600 text-white"
                            : "rounded-tl-sm border border-white/10 bg-slate-800 text-slate-200"
                        }`}
                      >
                        <p className="whitespace-pre-wrap break-words">
                          {message.body}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* AI Draft */}
          {isAgent && aiDraft && (
            <div className="mx-5 mb-5 rounded-xl border border-indigo-500/30 bg-indigo-500/5 p-4 sm:mx-6">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-sm font-semibold text-indigo-300">
                  <Sparkles size={16} />
                  AI-generated draft
                </div>

                <button
                  type="button"
                  onClick={() => dispatch(clearAIDraft())}
                  className="text-xs text-slate-400 transition hover:text-white"
                >
                  Dismiss
                </button>
              </div>

              <p className="whitespace-pre-wrap break-words text-sm leading-6 text-slate-300">
                {aiDraft}
              </p>

              <div className="mt-4 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={handleUseDraft}
                  className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-indigo-500"
                >
                  <MessageCircle size={14} />
                  Use in reply
                </button>

                <button
                  type="button"
                  onClick={handleCopyDraft}
                  className="inline-flex items-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-xs font-medium text-slate-300 transition hover:bg-white/5"
                >
                  <Copy size={14} />
                  Copy draft
                </button>
              </div>
            </div>
          )}

          {isAgent && aiDraftError && (
            <div className="mx-5 mb-5 rounded-xl border border-red-500/20 bg-red-500/5 p-3 text-sm text-red-300 sm:mx-6">
              {aiDraftError}
            </div>
          )}

          {/* Reply Form */}
          <div className="border-t border-white/10 bg-slate-950/30 p-5 sm:p-6">
            {isClosed ? (
              <div className="flex items-center gap-3 rounded-xl border border-slate-700 bg-slate-800/50 p-4 text-sm text-slate-400">
                <CheckCircle2 className="h-5 w-5 shrink-0 text-slate-500" />
                This ticket is closed. New messages are disabled.
              </div>
            ) : (
              <>
                <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
                  <label
                    htmlFor="ticket-reply"
                    className="text-sm font-semibold text-slate-200"
                  >
                    Write a reply
                  </label>

                  {isAgent && (
                    <button
                      type="button"
                      onClick={handleGenerateAI}
                      disabled={aiDraftLoading}
                      className="inline-flex items-center gap-2 rounded-lg border border-indigo-500/30 bg-indigo-500/10 px-3 py-2 text-xs font-semibold text-indigo-300 transition hover:bg-indigo-500/20 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {aiDraftLoading ? (
                        <Loader2 size={14} className="animate-spin" />
                      ) : (
                        <Bot size={14} />
                      )}
                      {aiDraftLoading ? "Generating..." : "Generate AI Reply"}
                    </button>
                  )}
                </div>

                <form onSubmit={handleSendMessage}>
                  <textarea
                    id="ticket-reply"
                    value={reply}
                    onChange={(event) => setReply(event.target.value)}
                    placeholder="Write your message here..."
                    rows={4}
                    maxLength={5000}
                    disabled={messageSending}
                    className="w-full resize-y rounded-xl border border-white/10 bg-slate-950/70 px-4 py-3 text-sm leading-6 text-white outline-none transition placeholder:text-slate-600 focus:border-indigo-500/60 focus:ring-2 focus:ring-indigo-500/10 disabled:opacity-50"
                  />

                  <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                    <span className="text-xs text-slate-500">
                      {reply.length}/5000 characters
                    </span>

                    <button
                      type="submit"
                      disabled={messageSending || !reply.trim()}
                      className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-600/10 transition hover:bg-indigo-500 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {messageSending ? (
                        <Loader2 size={16} className="animate-spin" />
                      ) : (
                        <Send size={16} />
                      )}

                      {messageSending ? "Sending..." : "Send Reply"}
                    </button>
                  </div>
                </form>
              </>
            )}
          </div>
        </section>

        {/* Ticket Information */}
        <aside className="space-y-5">
          <div className="rounded-2xl border border-white/10 bg-slate-900/70 p-5 shadow-xl shadow-black/10">
            <h2 className="mb-5 font-semibold text-white">
              Ticket Information
            </h2>

            <div className="space-y-5">
              <div>
                <p className="mb-1 text-xs text-slate-500">Category</p>
                <p className="text-sm font-medium text-slate-200">
                  {formatLabel(selectedTicket.category)}
                </p>
              </div>

              <div>
                <label
                  htmlFor="ticket-status"
                  className="mb-2 block text-xs text-slate-500"
                >
                  Ticket Status
                </label>

                {isAdmin ? (
                  <select
                    id="ticket-status"
                    value={selectedTicket.status}
                    onChange={(event) =>
                      handleUpdateTicketField("status", event.target.value)
                    }
                    disabled={ticketUpdateLoading}
                    className="w-full rounded-xl border border-white/10 bg-slate-950 px-3 py-2.5 text-sm text-slate-200 outline-none transition focus:border-indigo-500 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <option value="open">Open</option>
                    <option value="in_progress">In Progress</option>
                    <option value="resolved">Resolved</option>
                    <option value="closed">Closed</option>
                  </select>
                ) : (
                  <p className="text-sm font-medium text-slate-200">
                    {formatLabel(selectedTicket.status)}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="ticket-priority"
                  className="mb-2 block text-xs text-slate-500"
                >
                  Ticket Priority
                </label>

                {isAdmin ? (
                  <select
                    id="ticket-priority"
                    value={selectedTicket.priority}
                    onChange={(event) =>
                      handleUpdateTicketField("priority", event.target.value)
                    }
                    disabled={ticketUpdateLoading}
                    className="w-full rounded-xl border border-white/10 bg-slate-950 px-3 py-2.5 text-sm text-slate-200 outline-none transition focus:border-indigo-500 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                    <option value="urgent">Urgent</option>
                  </select>
                ) : (
                  <p className="text-sm font-medium text-slate-200">
                    {formatLabel(selectedTicket.priority)}
                  </p>
                )}
              </div>

              <div>
                <p className="mb-1 text-xs text-slate-500">Customer ID</p>
                <p className="break-all text-xs text-slate-300">
                  {selectedTicket.customer_id}
                </p>
              </div>

              <div>
                <p className="mb-2 flex items-center gap-2 text-xs text-slate-500">
                  <UserCheck size={14} />
                  Assigned Agent
                </p>

                {isAdmin ? (
                  <div className="space-y-2">
                    <select
                      value={selectedTicket.assigned_to || ""}
                      onChange={(event) =>
                        handleAssignAgent(event.target.value)
                      }
                      disabled={agentsLoading || assignmentLoading}
                      className="w-full rounded-xl border border-white/10 bg-slate-950 px-3 py-2.5 text-sm text-slate-200 outline-none transition focus:border-indigo-500 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <option value="" disabled>
                        {agentsLoading
                          ? "Loading agents..."
                          : "Select an agent"}
                      </option>

                      {agents.map((agent) => (
                        <option key={agent.id} value={agent.id}>
                          {agent.full_name} ({agent.email})
                        </option>
                      ))}
                    </select>

                    {assignmentLoading && (
                      <p className="flex items-center gap-2 text-xs text-indigo-400">
                        <Loader2 size={13} className="animate-spin" />
                        Assigning ticket...
                      </p>
                    )}

                    {!agentsLoading && agents.length === 0 && (
                      <p className="text-xs text-amber-400">
                        No active support agents available.
                      </p>
                    )}
                  </div>
                ) : (
                  <p className="break-all text-xs text-slate-300">
                    {selectedTicket.assigned_to || "Not assigned"}
                  </p>
                )}
              </div>

              <div>
                <p className="mb-1 flex items-center gap-2 text-xs text-slate-500">
                  <CalendarDays size={14} />
                  Created At
                </p>
                <p className="text-sm text-slate-300">
                  {formatDate(selectedTicket.created_at)}
                </p>
              </div>

              <div>
                <p className="mb-1 flex items-center gap-2 text-xs text-slate-500">
                  <Clock3 size={14} />
                  Last Updated
                </p>
                <p className="text-sm text-slate-300">
                  {formatDate(selectedTicket.updated_at)}
                </p>
              </div>
            </div>
          </div>

          {/* AI Workspace */}
          <div className="overflow-hidden rounded-2xl border border-indigo-500/20 bg-gradient-to-br from-indigo-500/10 via-slate-900 to-slate-900 p-5">
            <div className="mb-3 flex items-center gap-2">
              <div className="rounded-lg bg-indigo-500/15 p-2">
                <Sparkles className="h-5 w-5 text-indigo-400" />
              </div>

              <h3 className="font-semibold text-white">AI Support Workspace</h3>
            </div>

            <p className="text-sm leading-6 text-slate-400">
              Generate a suggested response using the ticket context,
              conversation history, and your knowledge base.
            </p>

            {!isAgent && (
              <p className="mt-3 rounded-lg border border-white/10 bg-slate-950/40 p-3 text-xs leading-5 text-slate-500">
                AI response generation is available to support agents.
              </p>
            )}

            {isAgent && (
              <button
                type="button"
                onClick={handleGenerateAI}
                disabled={aiDraftLoading || isClosed}
                className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {aiDraftLoading ? (
                  <Loader2 size={16} className="animate-spin" />
                ) : (
                  <Bot size={16} />
                )}

                {isClosed
                  ? "Ticket Closed"
                  : aiDraftLoading
                    ? "Generating Draft..."
                    : "Generate AI Response"}
              </button>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
};

export default TicketDetails;
