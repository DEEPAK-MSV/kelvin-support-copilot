import type { ComponentProps } from "react";
export const panel = "rounded-2xl border border-slate-200 bg-white shadow-xs";

export function Button({
  primary = false,
  className = "",
  ...props
}: ComponentProps<"button"> & { primary?: boolean }) {
  const tone = primary
    ? "text-white bg-teal-700 disabled:opacity-40"
    : "border border-slate-200 bg-white";
  return (
    <button
      type="button"
      className={
        "inline-flex justify-center items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold " +
        tone +
        " " +
        className
      }
      {...props}
    />
  );
}
export function TextField({
  title,
  ...props
}: ComponentProps<"textarea"> & { title: string }) {
  return (
    <label className="block">
      <span className="text-[11px] font-bold tracking-widest uppercase text-slate-500">
        {title}
      </span>
      <textarea
        aria-label={title}
        className="mt-2 w-full border border-slate-200 rounded-lg p-3 text-sm"
        {...props}
      />
    </label>
  );
}
