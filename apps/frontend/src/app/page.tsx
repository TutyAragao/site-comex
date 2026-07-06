import { Badge, Card, CardContent, CardDescription, CardHeader, CardTitle } from '@wca/ui';
import {
  BarChart3,
  Bot,
  Briefcase,
  Building2,
  FileText,
  Landmark,
  Ship,
  Users,
} from 'lucide-react';

import { ApiStatusCard } from '@/components/api-status-card';
import { ThemeToggle } from '@/components/theme-toggle';

const MODULES = [
  { icon: Users, name: 'CRM', description: 'Leads, pipeline, follow-up e conversão', phase: 'Fase 3' },
  { icon: Briefcase, name: 'Comercial', description: 'Cotações, negociação e propostas', phase: 'Fase 4' },
  { icon: Ship, name: 'Operacional', description: 'Embarques, booking, BL e tracking', phase: 'Fase 5' },
  { icon: Landmark, name: 'Financeiro', description: 'Receitas, despesas, margens e fluxo de caixa', phase: 'Fase 6' },
  { icon: FileText, name: 'Documentos', description: 'Invoice, packing list, BL, DUIMP e certificados', phase: 'Fase 5' },
  { icon: Building2, name: 'Portal do Cliente', description: 'Operações, documentos e financeiro em um só lugar', phase: 'Fase 7' },
  { icon: BarChart3, name: 'BI', description: 'KPIs, dashboards e rankings', phase: 'Fase 8' },
  { icon: Bot, name: 'WCA AI', description: 'Assistente de comércio exterior com IA', phase: 'Fase 9' },
] as const;

export default function HomePage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-6xl flex-col gap-12 px-6 py-16">
      <header className="flex items-start justify-between gap-4">
        <div className="flex flex-col gap-4">
          <Badge variant="outline" className="w-fit">
            Fase 1 — Infraestrutura
          </Badge>
          <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">
            WCA <span className="text-primary">Connect</span>
          </h1>
          <p className="max-w-2xl text-lg text-muted-foreground">
            A plataforma da World Cargo Agency para administrar toda a sua operação de comércio
            exterior — embarques, cotações, documentos, financeiro e indicadores em um único lugar.
          </p>
        </div>
        <ThemeToggle />
      </header>

      <section aria-labelledby="status-heading" className="flex flex-col gap-4">
        <h2 id="status-heading" className="text-sm font-medium uppercase tracking-wide text-muted-foreground">
          Status da plataforma
        </h2>
        <ApiStatusCard />
      </section>

      <section aria-labelledby="modules-heading" className="flex flex-col gap-4">
        <h2 id="modules-heading" className="text-sm font-medium uppercase tracking-wide text-muted-foreground">
          Módulos do produto
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {MODULES.map(({ icon: Icon, name, description, phase }) => (
            <Card key={name} className="transition-shadow hover:shadow-md">
              <CardHeader>
                <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <Icon className="h-5 w-5" aria-hidden />
                </div>
                <CardTitle className="text-base">{name}</CardTitle>
                <CardDescription>{description}</CardDescription>
              </CardHeader>
              <CardContent>
                <Badge variant="secondary">{phase}</Badge>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      <footer className="border-t border-border pt-6 text-sm text-muted-foreground">
        World Cargo Agency — Freight Tech em construção. Roadmap completo em{' '}
        <code className="rounded bg-muted px-1.5 py-0.5">/docs/02-roadmap.md</code>.
      </footer>
    </main>
  );
}
