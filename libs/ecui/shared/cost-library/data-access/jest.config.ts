import jestConfigBuilder from '../../../../../jest.config-builder.mts';

export default jestConfigBuilder('ecui/shared/cost-library/data-access', {
    coverageThreshold: {
      global: {
        statements: 81,
        branches: 19,
        functions: 76,
        lines: 83,
      },
    },
  });
