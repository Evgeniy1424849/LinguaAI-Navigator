import { z } from "zod";
import { CATEGORIES, GOALS, LANGUAGES, LEVELS } from "./types";

export const itemInput = z.object({
  title: z.string().min(2).max(140),
  slug: z.string().max(80).regex(/^[a-z0-9-]*$/, "Только латиница, цифры и дефис").optional(),
  language: z.enum(LANGUAGES),
  category: z.enum(CATEGORIES),
  level: z.enum(LEVELS),
  goals: z.array(z.enum(GOALS)).default([]),
  price: z.coerce.number().int().min(0).max(10_000_000),
  price_unit: z.enum(["lesson", "month", "course"]),
  description: z.string().max(4000).default(""),
  ai_summary: z.object({ pros: z.string().max(400), cons: z.string().max(400) }).default({ pros: "", cons: "" }),
  tags: z.array(z.string().max(40)).max(10).default([]),
  rating: z.coerce.number().min(0).max(5).default(0),
  reviews_count: z.coerce.number().int().min(0).default(0),
  link: z.string().url().or(z.literal("")).default(""),
});

export const filtersQuery = z.object({
  language: z.enum(LANGUAGES).optional(),
  category: z.enum(CATEGORIES).optional(),
  level: z.enum(LEVELS).optional(),
  goal: z.enum(GOALS).optional(),
  maxPrice: z.coerce.number().int().positive().optional(),
  q: z.string().max(100).optional(),
  sort: z.enum(["rating", "price_asc", "price_desc", "new"]).optional(),
});

export const searchInput = z.object({
  query: z.string().trim().min(2).max(500),
  scope: z.enum(["all", "tutor", "course", "club"]).default("all"),
});

export const chatInput = z.object({
  messages: z
    .array(z.object({ role: z.enum(["user", "assistant"]), content: z.string().max(2000) }))
    .min(1)
    .max(20),
});

export const leadInput = z.object({
  kind: z.enum(["enroll", "support", "partner"]).default("enroll"),
  item_id: z.string().max(64).default(""),
  name: z.string().trim().min(2, "Укажите имя").max(80),
  contact: z.string().trim().min(5, "Укажите телефон, Telegram или email").max(120),
  preferred_time: z.string().max(80).default(""),
  message: z.string().max(2000).default(""),
  website: z.string().max(200).optional(), // honeypot: real users never fill this hidden field
});

export const leadPatch = z.object({ status: z.enum(["new", "contacted", "enrolled", "rejected"]) });

export const supportChatInput = z.object({
  messages: z.array(z.object({ role: z.enum(["user", "assistant"]), content: z.string().trim().min(1).max(2000) })).min(1).max(20),
});

export const agentInput = z.object({
  messages: z.array(z.object({ role: z.enum(["user", "assistant"]), content: z.string().trim().min(1).max(4000) })).min(1).max(30),
  shown_ids: z.array(z.string().max(64)).max(6).default([]),
});
