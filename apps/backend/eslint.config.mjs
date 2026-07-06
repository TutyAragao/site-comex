import base from '@wca/config/eslint/base';

export default [
  ...base,
  {
    rules: {
      // Decorators do NestJS exigem classes vazias em alguns casos (ex.: DTOs derivados)
      '@typescript-eslint/no-extraneous-class': 'off',
      // A injeção de dependência do Nest (emitDecoratorMetadata) exige imports de
      // runtime para classes injetadas — `import type` quebraria a DI
      '@typescript-eslint/consistent-type-imports': 'off',
    },
  },
];
