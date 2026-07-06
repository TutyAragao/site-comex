export const DEFAULT_PAGE_SIZE = 20;
export const MAX_PAGE_SIZE = 100;

export interface NormalizedPagination {
  page: number;
  pageSize: number;
  skip: number;
  take: number;
}

/** Normaliza parâmetros de paginação vindos da query string, aplicando limites seguros. */
export function normalizePagination(page?: number, pageSize?: number): NormalizedPagination {
  const safePage = Math.max(1, Math.floor(page ?? 1) || 1);
  const safeSize = Math.min(MAX_PAGE_SIZE, Math.max(1, Math.floor(pageSize ?? DEFAULT_PAGE_SIZE) || DEFAULT_PAGE_SIZE));
  return {
    page: safePage,
    pageSize: safeSize,
    skip: (safePage - 1) * safeSize,
    take: safeSize,
  };
}

export function buildPaginationMeta(page: number, pageSize: number, totalItems: number) {
  return {
    page,
    pageSize,
    totalItems,
    totalPages: Math.max(1, Math.ceil(totalItems / pageSize)),
  };
}
