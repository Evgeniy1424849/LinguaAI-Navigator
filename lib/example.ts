/** Seeded demo listings have fixed ids (see lib/seed.ts); anything added in the admin panel gets a random UUID. */
export const EXAMPLE_ID_PREFIX = "00000000-0000-4000-8000-";
export const isExample = (item: { id: string }) => item.id.startsWith(EXAMPLE_ID_PREFIX);
