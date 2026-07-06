/**
 * Enumerações de domínio de comércio exterior compartilhadas por toda a plataforma.
 * Fonte única de verdade — o schema Prisma e o frontend derivam destes valores.
 */

/** Incoterms 2020 (ICC). */
export const INCOTERMS = [
  'EXW',
  'FCA',
  'FAS',
  'FOB',
  'CFR',
  'CIF',
  'CPT',
  'CIP',
  'DAP',
  'DPU',
  'DDP',
] as const;
export type Incoterm = (typeof INCOTERMS)[number];

/** Modais de transporte suportados pela plataforma. */
export const TRANSPORT_MODES = ['OCEAN_FCL', 'OCEAN_LCL', 'AIR', 'ROAD', 'MULTIMODAL'] as const;
export type TransportMode = (typeof TRANSPORT_MODES)[number];

/** Sentido da operação sob a ótica do cliente brasileiro. */
export const TRADE_DIRECTIONS = ['IMPORT', 'EXPORT'] as const;
export type TradeDirection = (typeof TRADE_DIRECTIONS)[number];

/** Papéis de acesso à plataforma (RBAC — detalhado na Fase 2). */
export const USER_ROLES = ['SUPER_ADMIN', 'ADMIN', 'OPERATOR', 'SALES', 'FINANCE', 'CLIENT'] as const;
export type UserRole = (typeof USER_ROLES)[number];
