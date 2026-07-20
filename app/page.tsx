import Link from "next/link";

const ICON = {
  width: 20,
  height: 20,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};

function Logo() {
  return (
    <Link href="/" className="flex items-center gap-2.5">
      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-ink text-white">
        <svg {...ICON} width={18} height={18}>
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
          <path d="M9 12l2 2 4-4" />
        </svg>
      </span>
      <span className="text-[17px] font-bold tracking-[-0.02em] text-ink">
        LifeVault AI
      </span>
    </Link>
  );
}

function Eyebrow({ children }: { children: React.ReactNode }) {
  return (
    <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-stone">
      {children}
    </span>
  );
}

export default function Home() {
  return (
    <main className="min-h-screen bg-paper text-ink antialiased">
      {/* ---------- Nav ---------- */}
      <header className="absolute inset-x-0 top-0 z-20">
        <nav className="mx-auto flex max-w-[1200px] items-center justify-between px-6 py-5">
          <Logo />
          <div className="hidden items-center gap-1 md:flex">
            {["Features", "How it works", "Pricing"].map((l) => (
              <a
                key={l}
                href={`#${l.toLowerCase().replace(/\s+/g, "-")}`}
                className="rounded-lg px-3 py-1.5 text-sm font-medium text-ink/80 transition-colors hover:bg-ink/5 hover:text-ink"
              >
                {l}
              </a>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <Link
              href="/login"
              className="rounded-lg px-3 py-1.5 text-sm font-medium text-ink/80 transition-colors hover:bg-ink/5 hover:text-ink"
            >
              Log in
            </Link>
            <Link
              href="/signup"
              className="rounded-lg bg-ink px-4 py-2 text-sm font-medium text-white transition-opacity hover:opacity-90"
            >
              Get started
            </Link>
          </div>
        </nav>
      </header>

      {/* ---------- Hero ---------- */}
      <section className="relative overflow-hidden bg-gradient-to-r from-azure to-teal px-6 pb-56 pt-36 text-center text-white">
        <div className="mx-auto max-w-3xl">
          <span className="inline-flex items-center gap-2 rounded-full bg-white/90 px-4 py-1.5 text-xs font-medium text-ink shadow-sm">
            <span className="h-1.5 w-1.5 rounded-full bg-teal" />
            AI-powered expiry tracking
          </span>
          <h1 className="mt-7 font-display text-4xl font-black leading-[1.05] tracking-[0.01em] sm:text-6xl">
            Never sell expired stock again
          </h1>
          <p className="mx-auto mt-6 max-w-xl text-lg leading-relaxed text-white/90">
            Scan any product, let AI read the expiry date, and get alerted before
            it lapses. Built for pharmacies and grocery stores that can&apos;t
            afford surprises.
          </p>
          <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/signup"
              className="rounded-lg bg-ink px-6 py-3 text-sm font-semibold text-white transition-opacity hover:opacity-90"
            >
              Start free
            </Link>
            <Link
              href="/login"
              className="rounded-lg bg-white px-6 py-3 text-sm font-semibold text-ink transition-opacity hover:opacity-90"
            >
              Sign in
            </Link>
          </div>
        </div>
      </section>

      {/* ---------- Floating product mockup ---------- */}
      <div className="relative z-10 mx-auto -mt-44 max-w-4xl px-6">
        <div className="overflow-hidden rounded-[18px] border border-[#1a3a12]/60 bg-white shadow-[0px_20px_25px_-5px_rgba(0,0,0,0.15),0px_8px_10px_-6px_rgba(0,0,0,0.1)]">
          <div className="flex items-center gap-1.5 border-b border-black/[0.06] bg-paper px-4 py-3">
            <span className="h-2.5 w-2.5 rounded-full bg-coral" />
            <span className="h-2.5 w-2.5 rounded-full bg-amber" />
            <span className="h-2.5 w-2.5 rounded-full bg-teal" />
            <span className="ml-3 text-xs font-medium text-stone">
              LifeVault AI · Dashboard
            </span>
          </div>
          <div className="p-6">
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
              {[
                { label: "Active items", value: "1,284", tint: "bg-white", accent: "text-ink" },
                { label: "Expired", value: "6", tint: "bg-peach", accent: "text-coral" },
                { label: "Critical", value: "12", tint: "bg-peach", accent: "text-amber" },
                { label: "Expiring soon", value: "38", tint: "bg-mint", accent: "text-teal" },
              ].map((s) => (
                <div
                  key={s.label}
                  className="rounded-[14px] border border-black/[0.06] bg-white p-4 shadow-[0px_1px_3px_rgba(0,0,0,0.08)]"
                >
                  <p className="text-xs font-medium text-stone">{s.label}</p>
                  <p className={`mt-2 text-2xl font-bold ${s.accent}`}>{s.value}</p>
                </div>
              ))}
            </div>
            <div className="mt-4 rounded-[14px] border border-black/[0.06] bg-white p-4">
              <p className="text-xs font-medium text-stone">Inventory health</p>
              <div className="mt-3 flex h-2.5 overflow-hidden rounded-full bg-paper">
                <div className="w-[4%] bg-coral" />
                <div className="w-[9%] bg-amber" />
                <div className="w-[24%] bg-teal" />
                <div className="w-[63%] bg-azure" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ---------- Features ---------- */}
      <section id="features" className="mx-auto max-w-[1200px] px-6 pt-28">
        <div className="mx-auto max-w-2xl text-center">
          <Eyebrow>Why LifeVault</Eyebrow>
          <h2 className="mt-3 font-display text-3xl font-extrabold tracking-[0.01em] sm:text-[42px]">
            Everything you need to stay ahead of expiry
          </h2>
          <p className="mt-4 text-lg text-stone">
            Stop counting shelves by hand. Point your phone, and let the AI do the
            reading, sorting, and reminding.
          </p>
        </div>

        <div className="mt-14 grid grid-cols-1 gap-5 md:grid-cols-3">
          {[
            {
              wash: "bg-mint",
              title: "Scan in seconds",
              body: "Snap a product label and AI extracts the name and expiry date instantly — no typing, no barcodes required.",
              icon: (
                <svg {...ICON}>
                  <path d="M3 7V5a2 2 0 0 1 2-2h2M17 3h2a2 2 0 0 1 2 2v2M21 17v2a2 2 0 0 1-2 2h-2M7 21H5a2 2 0 0 1-2-2v-2" />
                  <circle cx="12" cy="12" r="3" />
                </svg>
              ),
            },
            {
              wash: "bg-peach",
              title: "Never miss a date",
              body: "Daily in-app and email digests surface what's expired, critical, and expiring within seven days.",
              icon: (
                <svg {...ICON}>
                  <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
                  <path d="M13.73 21a2 2 0 0 1-3.46 0" />
                </svg>
              ),
            },
            {
              wash: "bg-lavender",
              title: "Built for your team",
              body: "Invite staff, assign roles, and keep every store's inventory in one shared, always-current view.",
              icon: (
                <svg {...ICON}>
                  <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                  <circle cx="9" cy="7" r="4" />
                  <path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
                </svg>
              ),
            },
          ].map((f) => (
            <div key={f.title} className={`rounded-[18px] ${f.wash} p-8`}>
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/70 text-ink">
                {f.icon}
              </span>
              <h3 className="mt-6 text-xl font-semibold tracking-[-0.01em] text-ink">
                {f.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-stone">{f.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ---------- How it works ---------- */}
      <section id="how-it-works" className="mx-auto max-w-[1200px] px-6 pt-28">
        <div className="mx-auto max-w-2xl text-center">
          <Eyebrow>How it works</Eyebrow>
          <h2 className="mt-3 font-display text-3xl font-extrabold tracking-[0.01em] sm:text-[42px]">
            Three steps to zero waste
          </h2>
        </div>

        <div className="mt-14 grid grid-cols-1 gap-8 md:grid-cols-3">
          {[
            { n: "01", t: "Scan the label", d: "Open the camera and capture any product. Works for pharmacy and grocery items alike." },
            { n: "02", t: "AI reads it", d: "The expiry date and product name are extracted and filed into your inventory automatically." },
            { n: "03", t: "Get alerted", d: "As dates approach, LifeVault flags what needs attention so nothing slips past its date." },
          ].map((s, i) => (
            <div key={s.n} className="relative">
              <span className="font-display text-5xl font-black text-azure">
                {s.n}
              </span>
              <h3 className="mt-4 text-lg font-semibold tracking-[-0.01em] text-ink">
                {s.t}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-stone">{s.d}</p>
              {i < 2 && (
                <span className="absolute right-0 top-6 hidden text-stone/30 md:block">
                  <svg {...ICON} width={24} height={24}>
                    <path d="M5 12h14M13 6l6 6-6 6" />
                  </svg>
                </span>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* ---------- Stats band ---------- */}
      <section className="mx-auto mt-28 max-w-[1200px] px-6">
        <div className="grid grid-cols-1 gap-px overflow-hidden rounded-[18px] border border-black/[0.06] bg-black/[0.06] sm:grid-cols-3">
          {[
            { v: "< 1s", l: "Average scan-to-extract time" },
            { v: "7 days", l: "Advance expiry warning window" },
            { v: "2", l: "Verticals: pharmacy & grocery" },
          ].map((s) => (
            <div key={s.l} className="bg-white p-8 text-center">
              <p className="font-display text-4xl font-extrabold text-ink">{s.v}</p>
              <p className="mt-2 text-sm text-stone">{s.l}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ---------- Final CTA ---------- */}
      <section id="pricing" className="mx-auto max-w-[1200px] px-6 py-28">
        <div className="overflow-hidden rounded-[22px] bg-gradient-to-r from-azure to-teal px-8 py-16 text-center text-white">
          <h2 className="mx-auto max-w-2xl font-display text-3xl font-extrabold tracking-[0.01em] sm:text-[40px]">
            Start tracking expiry dates today
          </h2>
          <p className="mx-auto mt-4 max-w-lg text-white/90">
            Free to get started. Set up your store and scan your first item in
            minutes.
          </p>
          <Link
            href="/signup"
            className="mt-8 inline-flex rounded-lg bg-ink px-7 py-3 text-sm font-semibold text-white transition-opacity hover:opacity-90"
          >
            Create your account
          </Link>
        </div>
      </section>

      {/* ---------- Footer ---------- */}
      <footer className="border-t border-black/[0.06]">
        <div className="mx-auto flex max-w-[1200px] flex-col items-center justify-between gap-4 px-6 py-8 sm:flex-row">
          <Logo />
          <p className="text-sm text-stone">
            © {new Date().getFullYear()} LifeVault AI. All rights reserved.
          </p>
          <div className="flex items-center gap-4 text-sm text-stone">
            <Link href="/login" className="hover:text-ink">Log in</Link>
            <Link href="/signup" className="hover:text-ink">Get started</Link>
          </div>
        </div>
      </footer>
    </main>
  );
}
