// next/navigation stand-in for the static demo (inner pages aren't part of it).
export const useRouter = () => ({ push: (href: string) => { location.hash = href === "/" ? "" : href; } });
