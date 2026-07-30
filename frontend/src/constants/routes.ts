export const ROUTES = {
  home: "/",
  dashboard: "/dashboard",
  notFound: "*",
} as const;

export const NAV_LINKS: { label: string; href: string }[] = [
  { label: "Features", href: "/#features" },
  { label: "How it works", href: "/#how-it-works" },
  { label: "Model", href: "/#model" },
  { label: "Stack", href: "/#stack" },
];
