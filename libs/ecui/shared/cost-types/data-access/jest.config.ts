import jestConfigBuilder from '../../../../../jest.config-builder.mts';

export default jestConfigBuilder('ecui/shared/cost-types/data-access', {
    coverageThreshold: {
      global: {
        statements: 94,
        branches: 19,
        functions: 90,
        lines: 95,
      },
    },
  });
