import type { Metadata } from "next";
import { IBM_Plex_Mono, DM_Sans, JetBrains_Mono } from "next/font/google";
import Providers from "./providers";
import ThemeToggle from "@/components/ui/ThemeToggle";
import QueryPreview from "@/components/preview/QueryPreview";
import ResultsPanel from "@/components/results/ResultsPanel";
import HistoryPanel from "@/components/sidebar/HistoryPanel";
import PresetsPanel from "@/components/sidebar/PresetsPanel";
import AppShell from "@/components/AppShell";
import "./globals.css";

const ibmPlexMono = IBM_Plex_Mono({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const dmSans = DM_Sans({
  variable: "--font-body",
  subsets: ["latin"],
});

const jetBrainsMono = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Origami — Visual Query Builder",
  description: "Build complex database queries visually",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${ibmPlexMono.variable} ${dmSans.variable} ${jetBrainsMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="bg-background text-foreground font-body min-h-full">
        <Providers>
          <AppShell>
            <div className="flex h-screen overflow-hidden">
              {/* Sidebar: 280px wide, fixed */}
              <aside className="w-[280px] shrink-0 bg-forge-steel border-r border-forge-rim flex flex-col">
                <div className="p-4 border-b border-forge-rim">
                  <span className="font-display text-forge-ember text-lg">
                    Origami
                  </span>
                </div>
                {/* Placeholder slots for SchemaPanel, HistoryPanel, PresetsPanel */}
                <div className="flex-1 overflow-y-auto p-4 space-y-6">
                  <div className="text-forge-ash text-sm">
                    Schema — coming soon
                  </div>
                  <details open className="group">
                    <summary className="list-none cursor-pointer flex items-center justify-between text-forge-silver text-xs font-mono uppercase tracking-widest hover:text-forge-ember transition-colors">
                      History
                      <span className="text-forge-ash group-open:rotate-180 transition-transform">▼</span>
                    </summary>
                    <div className="mt-4">
                      <HistoryPanel />
                    </div>
                  </details>
                  <details open className="group">
                    <summary className="list-none cursor-pointer flex items-center justify-between text-forge-silver text-xs font-mono uppercase tracking-widest hover:text-forge-ember transition-colors">
                      Presets
                      <span className="text-forge-ash group-open:rotate-180 transition-transform">▼</span>
                    </summary>
                    <div className="mt-4">
                      <PresetsPanel />
                    </div>
                  </details>
                </div>
              </aside>

              {/* Main area */}
              <main className="flex-1 flex flex-col overflow-hidden">
                {/* Top nav bar */}
                <header className="h-12 bg-forge-steel border-b border-forge-rim flex items-center justify-between px-4 shrink-0">
                  <span className="text-forge-ash text-sm font-mono">
                    Visual Query Builder
                  </span>
                  <ThemeToggle />
                </header>

                {/* Content area: builder (top) + preview + results (bottom) */}
                <div className="flex-1 overflow-hidden flex flex-col divide-y divide-forge-rim">
                  {/* Builder zone */}
                  <section className="flex-1 overflow-y-auto p-6 min-h-[200px]">
                    {children}
                  </section>
                  {/* Preview + Results zone */}
                  <section className="h-[340px] flex divide-x divide-forge-rim">
                    <div className="flex-1 overflow-auto">
                      <QueryPreview />
                    </div>
                    <div className="flex-1 overflow-auto">
                      <ResultsPanel />
                    </div>
                  </section>
                </div>
              </main>
            </div>
          </AppShell>
        </Providers>
      </body>
    </html>
  );
}
