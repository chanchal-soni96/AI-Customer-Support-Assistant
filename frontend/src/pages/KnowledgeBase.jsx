
import { useMemo, useState } from "react";
import {
  Search,
  BookOpen,
  FileText,
  Plus,
  Clock3,
  ArrowUpRight,
  FolderOpen,
  Sparkles,
  ShieldCheck,
  CreditCard,
  Settings,
  Users,
} from "lucide-react";

const articles = [
  {
    id: 1,
    title: "How to reset your account password",
    description:
      "A step-by-step guide to securely resetting your password and recovering access to your account.",
    category: "Account & Login",
    updated: "Dec 22, 2026",
    readTime: "4 min read",
    status: "Published",
    icon: ShieldCheck,
  },
  {
    id: 2,
    title: "Understanding billing and subscriptions",
    description:
      "Learn about subscription plans, billing cycles, invoices, and payment-related questions.",
    category: "Billing",
    updated: "Dec 20, 2026",
    readTime: "6 min read",
    status: "Published",
    icon: CreditCard,
  },
  {
    id: 3,
    title: "Managing your profile settings",
    description:
      "Discover how to update your profile information, preferences, and account settings.",
    category: "Account & Login",
    updated: "Dec 18, 2026",
    readTime: "3 min read",
    status: "Published",
    icon: Settings,
  },
  {
    id: 4,
    title: "Contacting the customer support team",
    description:
      "Find out how to submit a support ticket and communicate with our support team.",
    category: "Support",
    updated: "Dec 15, 2026",
    readTime: "5 min read",
    status: "Published",
    icon: Users,
  },
  {
    id: 5,
    title: "Frequently asked questions",
    description:
      "Answers to common questions about using the platform and resolving everyday issues.",
    category: "General",
    updated: "Dec 12, 2026",
    readTime: "7 min read",
    status: "Published",
    icon: BookOpen,
  },
  {
    id: 6,
    title: "Troubleshooting common login issues",
    description:
      "Solutions for common authentication errors, login failures, and account access problems.",
    category: "Account & Login",
    updated: "Dec 10, 2026",
    readTime: "5 min read",
    status: "Draft",
    icon: ShieldCheck,
  },
];

const categories = [
  "All articles",
  "Account & Login",
  "Billing",
  "Support",
  "General",
];

const KnowledgeBase = () => {
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("All articles");

  const filteredArticles = useMemo(() => {
    return articles.filter((article) => {
      const matchesCategory =
        activeCategory === "All articles" ||
        article.category === activeCategory;

      const matchesSearch =
        article.title.toLowerCase().includes(search.toLowerCase()) ||
        article.description.toLowerCase().includes(search.toLowerCase());

      return matchesCategory && matchesSearch;
    });
  }, [search, activeCategory]);

  return (
    <div className="space-y-7 pb-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm text-blue-400">
            <BookOpen size={16} />
            Knowledge management
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Knowledge Base
          </h1>

          <p className="mt-2 max-w-xl text-sm leading-6 text-slate-400">
            Find helpful resources, guides, and answers to common customer
            questions.
          </p>
        </div>

        <button
          type="button"
          disabled
          title="Article creation will be enabled during backend integration"
          className="inline-flex w-full cursor-not-allowed items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white opacity-60 sm:w-auto"
        >
          <Plus size={17} />
          Create article
        </button>
      </div>

      {/* Hero search */}
      <section className="relative overflow-hidden rounded-2xl border border-blue-500/20 bg-gradient-to-br from-blue-600/20 via-[#172554] to-[#111827] p-6 sm:p-8">
        <div className="pointer-events-none absolute -right-12 -top-16 h-48 w-48 rounded-full bg-blue-500/10 blur-3xl" />

        <div className="relative max-w-2xl">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-blue-400/20 bg-blue-400/10 px-3 py-1.5 text-xs font-medium text-blue-300">
            <Sparkles size={13} />
            Find answers faster
          </div>

          <h2 className="text-xl font-bold text-white sm:text-2xl">
            How can we help you?
          </h2>

          <p className="mt-2 text-sm text-slate-400">
            Search our guides and documentation to find the information you need.
          </p>

          <div className="relative mt-5">
            <Search
              size={19}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
            />
            <input
              type="text"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search articles, guides, and topics..."
              className="h-12 w-full rounded-xl border border-white/10 bg-[#0B1220]/90 pl-12 pr-4 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-blue-400/60 focus:ring-2 focus:ring-blue-500/10"
            />
          </div>
        </div>
      </section>

      {/* Summary */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-white/[0.07] bg-[#111827] p-4">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-400">Total articles</p>
            <FileText size={18} className="text-blue-400" />
          </div>
          <p className="mt-3 text-2xl font-bold text-white">
            {articles.length}
          </p>
          <p className="mt-1 text-xs text-slate-500">Sample articles</p>
        </div>

        <div className="rounded-xl border border-white/[0.07] bg-[#111827] p-4">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-400">Published</p>
            <BookOpen size={18} className="text-emerald-400" />
          </div>
          <p className="mt-3 text-2xl font-bold text-white">
            {articles.filter((article) => article.status === "Published").length}
          </p>
          <p className="mt-1 text-xs text-slate-500">Available articles</p>
        </div>

        <div className="rounded-xl border border-white/[0.07] bg-[#111827] p-4">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-400">Drafts</p>
            <FolderOpen size={18} className="text-amber-400" />
          </div>
          <p className="mt-3 text-2xl font-bold text-white">
            {articles.filter((article) => article.status === "Draft").length}
          </p>
          <p className="mt-1 text-xs text-slate-500">Pending publication</p>
        </div>
      </div>

      {/* Category filters */}
      <section>
        <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-semibold text-white">Browse articles</h2>
            <p className="mt-1 text-xs text-slate-500">
              Explore resources by category.
            </p>
          </div>

          <p className="text-xs text-slate-500">
            {filteredArticles.length} articles found
          </p>
        </div>

        <div className="mb-5 flex gap-2 overflow-x-auto pb-2">
          {categories.map((category) => (
            <button
              key={category}
              type="button"
              onClick={() => setActiveCategory(category)}
              className={`shrink-0 rounded-lg border px-4 py-2 text-xs font-medium transition ${
                activeCategory === category
                  ? "border-blue-500/40 bg-blue-500/15 text-blue-400"
                  : "border-white/[0.08] bg-[#111827] text-slate-400 hover:border-white/20 hover:text-white"
              }`}
            >
              {category}
            </button>
          ))}
        </div>

        {/* Article cards */}
        {filteredArticles.length > 0 ? (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 2xl:grid-cols-3">
            {filteredArticles.map((article) => {
              const ArticleIcon = article.icon;

              return (
                <article
                  key={article.id}
                  className="group flex min-w-0 flex-col rounded-2xl border border-white/[0.07] bg-[#111827] p-5 transition duration-200 hover:-translate-y-1 hover:border-blue-500/30 hover:bg-[#151f30]"
                >
                  <div className="mb-5 flex items-start justify-between gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-blue-500/15 bg-blue-500/10 text-blue-400">
                      <ArticleIcon size={20} />
                    </div>

                    <span
                      className={`rounded-md px-2.5 py-1 text-[10px] font-semibold ${
                        article.status === "Published"
                          ? "bg-emerald-500/10 text-emerald-400"
                          : "bg-amber-500/10 text-amber-400"
                      }`}
                    >
                      {article.status}
                    </span>
                  </div>

                  <div className="flex-1">
                    <p className="mb-2 text-xs font-medium text-blue-400">
                      {article.category}
                    </p>

                    <h3 className="text-base font-semibold leading-6 text-white transition group-hover:text-blue-300">
                      {article.title}
                    </h3>

                    <p className="mt-3 text-sm leading-6 text-slate-400">
                      {article.description}
                    </p>
                  </div>

                  <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.07] pt-4">
                    <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500">
                      <span className="flex items-center gap-1.5">
                        <Clock3 size={13} />
                        {article.readTime}
                      </span>
                      <span>{article.updated}</span>
                    </div>

                    <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-400">
                      Preview
                      <ArrowUpRight size={14} />
                    </span>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-white/10 bg-[#111827] px-5 py-14 text-center">
            <Search className="mx-auto mb-3 text-slate-500" size={28} />
            <h3 className="font-semibold text-white">No articles found</h3>
            <p className="mt-2 text-sm text-slate-500">
              Try another search term or select a different category.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearch("");
                setActiveCategory("All articles");
              }}
              className="mt-4 text-sm font-medium text-blue-400 hover:text-blue-300"
            >
              Clear filters
            </button>
          </div>
        )}
      </section>

      <p className="text-center text-xs text-slate-500">
        Demo knowledge base — articles will be loaded from the backend during integration.
      </p>
    </div>
  );
};

export default KnowledgeBase;
