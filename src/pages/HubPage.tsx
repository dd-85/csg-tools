import { ArrowRight, CheckCircle2, Lock, PlusCircle, Printer } from 'lucide-react'
import type { ToolDefinition } from '../types/tool'

interface HubPageProps {
  tools: ToolDefinition[]
  onSelectTool: (slug: string) => void
}

export function HubPage({ tools, onSelectTool }: HubPageProps) {
  return (
    <div className="flex flex-col">
      {/* Branded Hero Banner */}
      <section
        className="text-white py-14 sm:py-20"
        style={{ background: 'var(--gradient-hero)' }}
      >
        <div className="container">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/15 border border-white/30 backdrop-blur-sm px-4 py-1.5 text-sm font-medium text-white mb-5">
              <Lock className="h-4 w-4" />
              CSG GmbH · Interne Web-Werkzeuge
            </span>
            <h1 className="font-heading text-3xl sm:text-4xl lg:text-5xl font-bold leading-tight tracking-tight text-white mb-4">
              Digitale Werkzeuge für den Arbeitsalltag
            </h1>
            <p className="text-lg sm:text-xl text-white/90 leading-relaxed mb-8">
              Erstellen Sie druckfertige Dienstausweise, einheitliche Bereichslogos und weitere
              betriebliche Unterlagen direkt im Browser — schnell, vorlagengetreu und vollständig
              ohne Datenübertragung an externe Server.
            </p>
            <div className="flex flex-wrap gap-4">
              {tools
                .filter((t) => t.status === 'active')
                .slice(0, 2)
                .map((tool, idx) => (
                  <button
                    key={tool.id}
                    type="button"
                    onClick={() => onSelectTool(tool.slug)}
                    className={
                      idx === 0
                        ? 'group inline-flex items-center gap-2 h-12 px-7 rounded-md bg-white text-primary font-semibold text-base shadow-xl hover:bg-white/95 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-primary'
                        : 'group inline-flex items-center gap-2 h-12 px-7 rounded-md bg-transparent border-2 border-white text-white font-semibold text-base hover:bg-white hover:text-primary transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-primary'
                    }
                  >
                    {tool.name} starten
                    <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
                  </button>
                ))}
            </div>
          </div>
        </div>
      </section>

      {/* Tool Grid Section */}
      <section className="py-16 bg-secondary">
        <div className="container">
          <div className="mb-10">
            <h2 className="font-heading text-3xl md:text-4xl font-bold text-foreground mb-2">
              Verfügbare Werkzeuge
            </h2>
            <p className="text-lg text-muted-foreground">
              Wählen Sie ein Werkzeug aus, um direkt loszulegen.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {tools.map((tool) => {
              const Icon = tool.icon
              const isActive = tool.status === 'active'
              return (
                <div
                  key={tool.id}
                  className={`group bg-white rounded-lg border border-border p-6 flex flex-col justify-between transition-all duration-300 ${
                    isActive
                      ? 'shadow-elegant hover:shadow-hover hover:-translate-y-1'
                      : 'shadow-sm opacity-80'
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-4 mb-5">
                      <div className="bg-primary/10 p-4 rounded-full text-primary">
                        <Icon className="h-7 w-7" />
                      </div>
                      <span
                        className={`text-xs font-semibold px-3 py-1 rounded-full ${
                          isActive
                            ? 'bg-primary/10 text-primary'
                            : 'bg-muted text-muted-foreground'
                        }`}
                      >
                        {isActive ? tool.category : 'In Planung'}
                      </span>
                    </div>

                    <h3 className="font-heading text-xl font-semibold text-foreground mb-2">
                      {tool.name}
                    </h3>
                    <p className="text-sm text-muted-foreground leading-relaxed mb-6">
                      {tool.description}
                    </p>
                  </div>

                  {isActive ? (
                    <button
                      type="button"
                      onClick={() => onSelectTool(tool.slug)}
                      className="w-full h-11 px-4 border border-primary bg-white text-primary hover:bg-primary hover:text-white text-sm font-semibold rounded-md transition-all inline-flex items-center justify-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
                    >
                      Werkzeug öffnen
                      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                    </button>
                  ) : (
                    <div className="w-full h-11 px-4 border border-dashed border-border bg-secondary/50 text-muted-foreground text-sm font-medium rounded-md inline-flex items-center justify-center gap-2">
                      <PlusCircle className="h-4 w-4" />
                      Folgt in Kürze
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* Benefits / Privacy Band */}
      <section className="py-16 bg-white">
        <div className="container">
          <div className="bg-white rounded-lg border border-border shadow-elegant p-8">
            <div className="flex items-center gap-3 mb-6">
              <div className="bg-primary/10 p-3 rounded-full text-primary">
                <Printer className="h-6 w-6" />
              </div>
              <h3 className="font-heading text-xl font-semibold text-foreground">
                Entwickelt für zuverlässige Arbeitsabläufe
              </h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[
                'Millimetergenaue 120 × 120 mm PDF-Ausgabe für den PVC-Kartendruckträger',
                'Einheitliche CSG-Bereichslogos mit CSG-Schild als hochauflösendes, transparentes PNG',
                '100 % lokale Verarbeitung im Browser — keine Speicherung auf Servern',
                'Erweiterbare Plattform für zukünftige CSG-Werkzeuge',
              ].map((item) => (
                <div key={item} className="flex items-start gap-3">
                  <CheckCircle2 className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                  <span className="text-sm text-foreground">{item}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
