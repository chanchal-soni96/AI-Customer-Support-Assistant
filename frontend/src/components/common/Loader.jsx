
import { Headphones } from "lucide-react";

const Loader = ({ message = "Loading your workspace..." }) => {
  return (
    <div className="flex min-h-[60vh] w-full flex-col items-center justify-center gap-5 px-4">
      <div className="relative flex h-16 w-16 items-center justify-center rounded-2xl border border-blue-500/20 bg-blue-500/10">
        <Headphones size={28} className="text-blue-400" />
        <span className="absolute -right-1 -top-1 h-4 w-4 animate-ping rounded-full bg-blue-500 opacity-60" />
        <span className="absolute -right-1 -top-1 h-4 w-4 rounded-full border-2 border-[#0B1220] bg-blue-500" />
      </div>

      <div className="text-center">
        <p className="text-sm font-semibold text-white">{message}</p>
        <p className="mt-2 text-xs text-slate-500">
          Please wait while we prepare everything.
        </p>
      </div>

      <div className="h-1 w-40 overflow-hidden rounded-full bg-white/10">
        <div className="h-full w-1/2 animate-pulse rounded-full bg-blue-500" />
      </div>
    </div>
  );
};

export default Loader;
