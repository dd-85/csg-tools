import { useState, type ReactNode } from 'react'
import { Mail, MapPin, Menu, Phone, ShieldCheck, X } from 'lucide-react'
import type { ToolDefinition } from '../types/tool'

interface LayoutProps {
  tools: ToolDefinition[]
  activeRoute: string
  onNavigate: (route: string) => void
  children: ReactNode
}

export function Layout({ tools, activeRoute, onNavigate, children }: LayoutProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const activeTools = tools.filter((t) => t.status === 'active')

  const handleNav = (route: string) => {
    onNavigate(route)
    setMobileMenuOpen(false)
  }

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      {/* Sticky Header */}
      <header className="sticky top-0 z-50 h-20 bg-white border-b border-border shadow-lg">
        <div className="container h-full flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => handleNav('/')}
            className="flex items-center gap-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 rounded-md"
            aria-label="Zur CSG Tools Übersicht"
          >
            <img
              src="./assets/csg_logo_shield_full.png"
              alt="CSG GmbH — Security & Facility Management"
              className="w-44 sm:w-56 h-auto object-contain"
            />
          </button>

          {/* Desktop Navigation */}
          <nav className="hidden xl:flex items-center space-x-8" aria-label="Hauptnavigation">
            <button
              type="button"
              onClick={() => handleNav('/')}
              className={`text-lg font-medium uppercase tracking-wide transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 rounded-sm px-1 py-1 ${
                activeRoute === '/'
                  ? 'text-primary font-semibold'
                  : 'text-foreground hover:text-primary'
              }`}
            >
              Übersicht
            </button>
            {activeTools.map((tool) => {
              const route = `/${tool.slug}`
              const isActive = activeRoute === route
              return (
                <button
                  key={tool.id}
                  type="button"
                  onClick={() => handleNav(route)}
                  className={`text-lg font-medium uppercase tracking-wide transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 rounded-sm px-1 py-1 ${
                    isActive
                      ? 'text-primary font-semibold'
                      : 'text-foreground hover:text-primary'
                  }`}
                >
                  {tool.shortName}
                </button>
              )
            })}
            <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3.5 py-1.5 text-xs font-semibold text-primary">
              <ShieldCheck className="h-4 w-4" />
              100 % Lokal im Browser
            </span>
          </nav>

          {/* Mobile Menu Button */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="xl:hidden inline-flex items-center justify-center h-11 w-11 rounded-md border border-border text-foreground hover:bg-primary/10 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
            aria-label="Menü umschalten"
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="xl:hidden bg-white border-b border-border shadow-lg">
            <nav className="container py-4 flex flex-col gap-1" aria-label="Mobile Navigation">
              <button
                type="button"
                onClick={() => handleNav('/')}
                className={`min-h-[44px] w-full text-left px-3 rounded-md text-base font-medium uppercase tracking-wide transition-colors ${
                  activeRoute === '/'
                    ? 'bg-primary/10 text-primary font-semibold'
                    : 'text-foreground hover:bg-secondary'
                }`}
              >
                Übersicht
              </button>
              {activeTools.map((tool) => {
                const route = `/${tool.slug}`
                const isActive = activeRoute === route
                return (
                  <button
                    key={tool.id}
                    type="button"
                    onClick={() => handleNav(route)}
                    className={`min-h-[44px] w-full text-left px-3 rounded-md text-base font-medium uppercase tracking-wide transition-colors ${
                      isActive
                        ? 'bg-primary/10 text-primary font-semibold'
                        : 'text-foreground hover:bg-secondary'
                    }`}
                  >
                    {tool.shortName}
                  </button>
                )
              })}
            </nav>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col">{children}</main>

      {/* Dark Slate Footer */}
      <footer className="bg-slateDark text-white py-12 mt-auto">
        <div className="container">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div>
              <div className="flex items-center gap-3 mb-3">
                <img
                  src="./assets/csg_logo_shield.png"
                  alt="CSG Schild"
                  className="h-9 w-auto"
                />
                <h2 className="font-heading text-2xl font-bold text-white">CSG GmbH</h2>
              </div>
              <p className="text-sm text-white/80 leading-relaxed">
                Interne Werkzeug-Suite für Mitarbeiterverwaltung, Ausweiserstellung und
                betriebliche Abläufe. Alle Eingaben und Fotos bleiben ausschließlich lokal in
                Ihrem Browser.
              </p>
            </div>

            <div>
              <h3 className="font-heading text-lg font-semibold text-white mb-3">Werkzeuge</h3>
              <ul className="space-y-2 text-sm text-white/80">
                <li>
                  <button
                    type="button"
                    onClick={() => handleNav('/')}
                    className="hover:text-white transition-colors"
                  >
                    Alle Werkzeuge (Übersicht)
                  </button>
                </li>
                {activeTools.map((tool) => (
                  <li key={tool.id}>
                    <button
                      type="button"
                      onClick={() => handleNav(`/${tool.slug}`)}
                      className="hover:text-white transition-colors"
                    >
                      {tool.name}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="font-heading text-lg font-semibold text-white mb-3">Kontakt</h3>
              <ul className="space-y-2.5 text-sm text-white/80">
                <li className="flex items-start gap-2.5">
                  <MapPin className="h-4 w-4 text-white/70 shrink-0 mt-0.5" />
                  <span>Grether-Jürgens-Ring 73, 38446 Wolfsburg</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Phone className="h-4 w-4 text-white/70 shrink-0" />
                  <span>05363/9985333</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Mail className="h-4 w-4 text-white/70 shrink-0" />
                  <span>info@csg-24.de</span>
                </li>
              </ul>
            </div>
          </div>

          <div className="border-t border-white/30 mt-8 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-white/60">
            <p>© {new Date().getFullYear()} CSG GmbH — Security &amp; Facility Management</p>
            <p className="flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-white/70" />
              DSGVO-konform · Keine Serverübertragung personenbezogener Daten
            </p>
          </div>
        </div>
      </footer>
    </div>
  )
}
