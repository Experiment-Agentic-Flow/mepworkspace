import jestConfigBuilder from '../../../../../jest.config-builder.mts';

export default jestConfigBuilder('ecui/shared/cost-types/feature', {
    coverageThreshold: {
      global: {
        statements: 93,
        branches: 19,
        functions: 92,
        lines: 93,
      },
    },
  });
