// next/navigation stand-in for the static demo. Course and language pages aren't part of it → go home.
export const useRouter = () => ({
  push: (href: string) => { location.hash = href === "/" || /^\/(catalog|learn)\//.test(href) ? "" : href.slice(1); scrollTo(0, 0); },
});
