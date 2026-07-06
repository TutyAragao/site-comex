/**
 * Formatação de valores para exibição — moeda, datas e identificadores
 * usados em comércio exterior. Funções puras, sem dependências externas.
 */

export function formatCurrency(value: number, currency = 'BRL', locale = 'pt-BR'): string {
  return new Intl.NumberFormat(locale, { style: 'currency', currency }).format(value);
}

export function formatDate(date: Date | string, locale = 'pt-BR'): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return new Intl.DateTimeFormat(locale, { dateStyle: 'short' }).format(d);
}

export function formatDateTime(date: Date | string, locale = 'pt-BR'): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return new Intl.DateTimeFormat(locale, { dateStyle: 'short', timeStyle: 'short' }).format(d);
}

/** Formata CNPJ: 12345678000190 -> 12.345.678/0001-90. Retorna a entrada se inválida. */
export function formatCnpj(cnpj: string): string {
  const digits = cnpj.replace(/\D/g, '');
  if (digits.length !== 14) return cnpj;
  return digits.replace(/^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})$/, '$1.$2.$3/$4-$5');
}

/** Formata NCM: 84713012 -> 8471.30.12. Retorna a entrada se inválida. */
export function formatNcm(ncm: string): string {
  const digits = ncm.replace(/\D/g, '');
  if (digits.length !== 8) return ncm;
  return digits.replace(/^(\d{4})(\d{2})(\d{2})$/, '$1.$2.$3');
}
