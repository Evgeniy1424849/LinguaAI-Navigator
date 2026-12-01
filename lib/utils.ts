import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
export const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs));
/** Deterministic thousands grouping (Intl output differs between Node and browsers → hydration mismatches). */
export const formatNum = (n: number) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, " ");
export const formatKZT = (n: number) => formatNum(n) + " ₸";
