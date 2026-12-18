import { Wind, ShieldCheck } from "lucide-react";
export function Header({ model }: { model: string | null }) {
  return (
    <header className="bg-[#11283c] text-white">
      <div className="max-w-7xl mx-auto flex items-center gap-3 px-5 md:px-9 h-17">
        <Wind className="text-teal-300" size={30} />
        <b className="text-xl tracking-tight">Kelvin</b>
        <span className="border-l border-white/25 pl-3 text-sm text-slate-200">
          Support Copilot
        </span>
        <span className="ml-auto flex gap-2 items-center text-xs text-teal-100">
          <ShieldCheck size={16} /> {model || "Rules only"}{" "}
          <span className="hidden sm:inline">· Sending off</span>
        </span>
      </div>
    </header>
  );
}
