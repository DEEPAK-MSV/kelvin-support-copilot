import type { review } from "../server/engine";
export type { Row } from "../server/engine";
export type { Suggestion } from "../server/ai";
export type Decision = { status: string; note: string; reply: string };
export type Report = ReturnType<typeof review> & { model: string | null };
export type Update = (change: Partial<Decision>) => void;
