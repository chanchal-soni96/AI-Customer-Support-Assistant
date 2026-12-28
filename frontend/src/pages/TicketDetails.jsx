import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Paperclip,
  Send,
  Clock3,
  UserRound,
  Tag,
  AlertCircle,
  CheckCircle2,
  MoreHorizontal,
  Headphones,
  MessageSquare,
} from "lucide-react";

const sampleTicket = {
  id: "TKT-1024",
  subject: "Unable to access my account",
  description:
    "I have been trying to log in to my account, but I keep getting an authentication error even after resetting my password.",
  status: "Open",
  priority: "High",
  category: "Account & Login",
  createdAt: "December 24, 2026",
  customer: "Rahul Sharma",
  email: "rahul@example.com",
  messages: [
    {
      id: 1,
      sender: "Rahul Sharma",
      role: "Customer",
      time: "10:30 AM",
      message:
        "Hello, I am unable to access my account. I have already tried resetting my password, but the issue still persists.",
      type: "customer",
    },
    {
      id: 2,
      sender: "Support Team",
      role: "Support Agent",
      time: "11:15 AM",
      message:
        "Hi Rahul, thanks for reaching out. We are looking into this issue. Could you please confirm whether you are seeing an error message after submitting your login credentials?",
      type: "agent",
    },
    {
      id: 3,
      sender: "Rahul Sharma",
      role: "Customer",
      time: "11:42 AM",
      message:
        "Yes, it says invalid authentication credentials. This happens even with my newly reset password.",
      type: "customer",
    },
  ],
};

const TicketDetails = () => {
  const { id } = useParams();
  const [reply, setReply] = useState("");

  const ticket = { ...sampleTicket, id: id || sampleTicket.id };

  const handleReply = (event) => {
    event.preventDefault();
    if (!reply.trim()) return;

    // Message sending will be connected to the backend in Part 4.
    setReply("");
  };

  return (
    <div className="space-y-6 pb-8">
      {/* Header */}
      <div className="space-y-4">
        <Link
          to="/tickets"
          className="inline-flex items-center gap-2 text-sm text-slate-400 transition hover:text-blue-400"
        >
          <ArrowLeft size={16} />
          Back to tickets
        </Link>

        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3 sm:gap-4">
          <div className="min-w-0">
            <h1 className="break-words text-xl font-bold leading-tight tracking-tight text-white sm:text-2xl">
              {ticket.subject}
            </h1>

            <div className="mt-3">
              <span className="inline-flex rounded-lg border border-blue-500/20 bg-blue-500/10 px-3 py-1.5 text-xs font-semibold text-blue-400">
                {ticket.id}
              </span>
            </div>

            <p className="mt-3 text-xs leading-5 text-slate-400 sm:text-sm">
              Created on {ticket.createdAt}
            </p>
          </div>

          <button
            type="button"
            disabled
            title="More ticket options coming soon"
            aria-label="More ticket options coming soon"
            className="flex h-10 w-10 shrink-0 cursor-not-allowed items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-slate-500 opacity-60"
          >
            <MoreHorizontal size={20} />
          </button>
        </div>
      </div>

      {/* Main layout */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
        {/* Conversation */}
        <section className="min-w-0 overflow-hidden rounded-2xl border border-white/[0.08] bg-[#111827]">
          <div className="flex items-center justify-between border-b border-white/[0.07] px-5 py-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500/10 text-blue-400">
                <MessageSquare size={19} />
              </div>
              <div>
                <h2 className="font-semibold text-white">Conversation</h2>
                <p className="text-xs text-slate-500">
                  {ticket.messages.length} messages
                </p>
              </div>
            </div>

            <span className="rounded-full border border-amber-500/20 bg-amber-500/10 px-3 py-1 text-xs font-medium text-amber-400">
              {ticket.status}
            </span>
          </div>

          {/* Ticket description */}
          <div className="border-b border-white/[0.07] bg-white/[0.02] px-5 py-5">
            <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
              Original request
            </p>
            <p className="text-sm leading-6 text-slate-300">
              {ticket.description}
            </p>
          </div>

          {/* Messages */}
          <div className="space-y-6 p-5">
            {ticket.messages.map((message) => (
              <div key={message.id} className="flex gap-3">
                <div
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${
                    message.type === "agent"
                      ? "bg-blue-500/15 text-blue-400"
                      : "bg-violet-500/15 text-violet-400"
                  }`}
                >
                  {message.type === "agent" ? (
                    <Headphones size={18} />
                  ) : (
                    <UserRound size={18} />
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="mb-2 flex flex-wrap items-center gap-2">
                    <span className="text-sm font-semibold text-white">
                      {message.sender}
                    </span>
                    <span className="rounded-md bg-white/[0.06] px-2 py-0.5 text-[10px] font-medium text-slate-400">
                      {message.role}
                    </span>
                    <span className="text-xs text-slate-500">
                      {message.time}
                    </span>
                  </div>

                  <div className="rounded-xl rounded-tl-sm border border-white/[0.06] bg-white/[0.035] p-4">
                    <p className="text-sm leading-6 text-slate-300">
                      {message.message}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Reply area */}
          <div className="border-t border-white/[0.07] p-5">
            <form onSubmit={handleReply}>
              <label
                htmlFor="ticket-reply"
                className="mb-3 block text-sm font-semibold text-white"
              >
                Write a reply
              </label>

              <textarea
                id="ticket-reply"
                value={reply}
                onChange={(event) => setReply(event.target.value)}
                rows={4}
                placeholder="Write your response here..."
                className="w-full resize-y rounded-xl border border-white/10 bg-[#0B1220] p-4 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-blue-500/60 focus:ring-2 focus:ring-blue-500/10"
              />

              <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-slate-400 transition hover:bg-white/[0.06] hover:text-white"
                >
                  <Paperclip size={16} />
                  Attach file
                </button>

                <button
                  type="submit"
                  disabled={!reply.trim()}
                  className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Send reply
                  <Send size={15} />
                </button>
              </div>
            </form>
            <p className="mt-3 text-xs text-slate-500">
              Demo interface — reply sending will be enabled during backend
              integration.
            </p>
          </div>
        </section>

        {/* Ticket information */}
        <aside className="space-y-5">
          <div className="rounded-2xl border border-white/[0.08] bg-[#111827] p-5">
            <h2 className="mb-5 font-semibold text-white">
              Ticket information
            </h2>

            <div className="space-y-5">
              <div>
                <p className="mb-2 text-xs text-slate-500">Priority</p>
                <span className="inline-flex items-center gap-2 rounded-lg bg-red-500/10 px-3 py-1.5 text-xs font-semibold text-red-400">
                  <AlertCircle size={14} />
                  {ticket.priority}
                </span>
              </div>

              <div>
                <p className="mb-2 text-xs text-slate-500">Status</p>
                <span className="inline-flex items-center gap-2 rounded-lg bg-blue-500/10 px-3 py-1.5 text-xs font-semibold text-blue-400">
                  <Clock3 size={14} />
                  {ticket.status}
                </span>
              </div>

              <div>
                <p className="mb-2 text-xs text-slate-500">Category</p>
                <div className="flex items-center gap-2 text-sm text-slate-300">
                  <Tag size={15} className="text-slate-500" />
                  {ticket.category}
                </div>
              </div>

              <div>
                <p className="mb-2 text-xs text-slate-500">Created</p>
                <p className="text-sm text-slate-300">{ticket.createdAt}</p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-white/[0.08] bg-[#111827] p-5">
            <h2 className="mb-5 font-semibold text-white">Customer details</h2>

            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-violet-500/15 text-violet-400">
                <UserRound size={20} />
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-white">
                  {ticket.customer}
                </p>
                <p className="truncate text-xs text-slate-500">
                  {ticket.email}
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-emerald-500/15 bg-emerald-500/[0.05] p-5">
            <div className="mb-3 flex items-center gap-2 text-emerald-400">
              <CheckCircle2 size={18} />
              <h2 className="text-sm font-semibold">Support workspace</h2>
            </div>
            <p className="text-xs leading-5 text-slate-400">
              Ticket information and conversation history are displayed here.
              Live updates and ticket actions will be connected to the backend.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
};

export default TicketDetails;
