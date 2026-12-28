
import { Link } from "react-router-dom";
import { ArrowLeft, Home, SearchX } from "lucide-react";

const NotFound = () => {
  return (
    <main className="flex min-h-[100svh] items-center justify-center bg-[#0B1220] px-4 py-10">
      <div className="w-full max-w-lg text-center">
        <div className="mx-auto mb-7 flex h-20 w-20 items-center justify-center rounded-3xl border border-blue-500/20 bg-blue-500/10 text-blue-400">
          <SearchX size={36} />
        </div>

        <p className="text-sm font-semibold tracking-[0.2em] text-blue-400">
          ERROR 404
        </p>

        <h1 className="mt-4 text-4xl font-bold tracking-tight text-white sm:text-5xl">
          Page not found
        </h1>

        <p className="mx-auto mt-4 max-w-sm text-sm leading-7 text-slate-400">
          The page you're looking for doesn't exist or may have been moved.
          Let's get you back to your workspace.
        </p>

        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Link
            to="/dashboard"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-500"
          >
            <Home size={17} />
            Back to dashboard
          </Link>

          <button
            type="button"
            onClick={() => window.history.back()}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-5 py-3 text-sm font-semibold text-slate-300 transition hover:bg-white/[0.08] hover:text-white"
          >
            <ArrowLeft size={17} />
            Go back
          </button>
        </div>
      </div>
    </main>
  );
};

export default NotFound;
