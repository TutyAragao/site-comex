'use client';

import { useEffect, useState } from 'react';
import type { HealthStatus } from '@wca/types';
import { Badge, Card, CardContent, CardDescription, CardHeader, CardTitle, Skeleton } from '@wca/ui';

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001';

type FetchState =
  | { state: 'loading' }
  | { state: 'error' }
  | { state: 'ready'; health: HealthStatus };

const STATUS_LABEL: Record<HealthStatus['status'], string> = {
  ok: 'Operacional',
  degraded: 'Degradado',
  down: 'Indisponível',
};

function statusVariant(status: HealthStatus['status']) {
  if (status === 'ok') return 'success' as const;
  if (status === 'degraded') return 'warning' as const;
  return 'destructive' as const;
}

export function ApiStatusCard() {
  const [result, setResult] = useState<FetchState>({ state: 'loading' });

  useEffect(() => {
    const controller = new AbortController();

    fetch(`${API_URL}/api/v1/health`, { signal: controller.signal })
      .then(async (res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const health = (await res.json()) as HealthStatus;
        setResult({ state: 'ready', health });
      })
      .catch(() => {
        if (!controller.signal.aborted) setResult({ state: 'error' });
      });

    return () => controller.abort();
  }, []);

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between gap-4">
          <div>
            <CardTitle className="text-base">API WCA Connect</CardTitle>
            <CardDescription>{API_URL}</CardDescription>
          </div>
          {result.state === 'loading' && <Skeleton className="h-6 w-24" />}
          {result.state === 'error' && <Badge variant="destructive">Sem conexão</Badge>}
          {result.state === 'ready' && (
            <Badge variant={statusVariant(result.health.status)}>
              {STATUS_LABEL[result.health.status]}
            </Badge>
          )}
        </div>
      </CardHeader>
      {result.state === 'ready' && (
        <CardContent className="flex gap-6 text-sm text-muted-foreground">
          <span>
            PostgreSQL:{' '}
            <strong className={result.health.services.database === 'up' ? 'text-success' : 'text-destructive'}>
              {result.health.services.database === 'up' ? 'online' : 'offline'}
            </strong>
          </span>
          <span>
            Redis:{' '}
            <strong className={result.health.services.redis === 'up' ? 'text-success' : 'text-destructive'}>
              {result.health.services.redis === 'up' ? 'online' : 'offline'}
            </strong>
          </span>
          <span>v{result.health.version}</span>
        </CardContent>
      )}
    </Card>
  );
}
