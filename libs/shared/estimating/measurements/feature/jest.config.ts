import jestConfigBuilder from '../../../../../jest.config-builder.mts';

export default jestConfigBuilder('shared/estimating/measurements/feature', {
  coveragePathIgnorePatterns: ['shared/estimating/measurements/feature/src/lib/transloco.scope.ts'],
  coverageThreshold: {
    global: {
      statements: 100,
      branches: 98,
      functions: 100,
      lines: 100,
    },
  },
});
