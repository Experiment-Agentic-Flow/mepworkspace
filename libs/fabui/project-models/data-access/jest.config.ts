import jestConfigBuilder from '../../../../jest.config-builder.mts';
export default jestConfigBuilder('fabui/project-models/data-access', {
  collectCoverageFrom: [
    'src/**/*.ts',
    '!src/**/*.spec.ts',
    '!src/**/index.ts',
    '!src/**/test.ts',
    '!src/**/tokens.ts',
    '!src/**/*.module.ts',
  ],
  coverageThreshold: {
    global: {
      statements: 80,
      branches: 80,
      functions: 80,
      lines: 80,
    },
  },
});
