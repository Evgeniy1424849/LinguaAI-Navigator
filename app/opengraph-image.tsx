import { ogImage, OG_SIZE } from "@/lib/og";
export const runtime = "nodejs";
export const size = OG_SIZE;
export const contentType = "image/png";
export const alt = "LinguaAI Navigator — подбор курсов и репетиторов с ИИ";
export default function Image() {
  return ogImage({ eyebrow: "English · Español · Français", title: "Найдите идеальный курс или репетитора за 30 секунд", subtitle: "ИИ-подбор с честными плюсами и минусами" });
}
