import { describe, expect, it } from 'vitest';

import { formatCnpj, formatNcm } from './format';
import { normalizePagination } from './pagination';

describe('formatCnpj', () => {
  it('formata um CNPJ válido', () => {
    expect(formatCnpj('12345678000190')).toBe('12.345.678/0001-90');
  });

  it('retorna a entrada quando inválido', () => {
    expect(formatCnpj('123')).toBe('123');
  });
});

describe('formatNcm', () => {
  it('formata um NCM válido', () => {
    expect(formatNcm('84713012')).toBe('8471.30.12');
  });
});

describe('normalizePagination', () => {
  it('aplica valores padrão', () => {
    expect(normalizePagination()).toEqual({ page: 1, pageSize: 20, skip: 0, take: 20 });
  });

  it('limita pageSize ao máximo permitido', () => {
    expect(normalizePagination(2, 999).pageSize).toBe(100);
    expect(normalizePagination(2, 999).skip).toBe(100);
  });

  it('rejeita valores negativos', () => {
    expect(normalizePagination(-5, -10)).toEqual({ page: 1, pageSize: 1, skip: 0, take: 1 });
  });
});
