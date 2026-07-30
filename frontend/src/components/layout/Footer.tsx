import { Radar } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-border-soft bg-ink-soft">
      <div className="mx-auto max-w-7xl px-5 py-14 sm:px-8">
        <div className="grid grid-cols-2 gap-10 sm:grid-cols-4">
          <div className="col-span-2 sm:col-span-1">
            <div className="flex items-center gap-2 font-display text-lg font-semibold text-text">
              <span className="flex size-8 items-center justify-center rounded-lg bg-gradient-to-br from-ember to-signal text-ink">
                <Radar className="size-4.5" strokeWidth={2.4} />
              </span>
              Meridian
            </div>
            <p className="mt-3 max-w-xs text-sm text-text-muted">
              Where your taste meets the signal. A hybrid recommendation engine built for people who
              take their watchlist seriously.
            </p>
          </div>

          <FooterColumn
            title="Product"
            links={["Features", "How it works", "Model overview", "Technology"]}
          />
          <FooterColumn title="Engine" links={["Content signal", "Collaborative signal", "Confidence scoring", "API status"]} />
          <FooterColumn title="Company" links={["About", "Changelog", "Research notes", "Contact"]} />
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-border-soft pt-6 sm:flex-row">
          <p className="text-xs text-text-faint">© {new Date().getFullYear()} Meridian. All rights reserved.</p>
          <p className="font-mono text-xs text-text-faint">hybrid-v3.1 · built for exploration, not surveillance</p>
        </div>
      </div>
    </footer>
  );
}

function FooterColumn({ title, links }: { title: string; links: string[] }) {
  return (
    <div>
      <h4 className="text-xs font-semibold uppercase tracking-wider text-text-faint">{title}</h4>
      <ul className="mt-4 space-y-2.5">
        {links.map((link) => (
          <li key={link}>
            <a href="#" className="text-sm text-text-muted transition-colors hover:text-text">
              {link}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
