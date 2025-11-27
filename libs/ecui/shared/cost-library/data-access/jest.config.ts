import jestConfigBuilder from '../../../../../jest.config-builder';

export default jestConfigBuilder('ecui/shared/cost-library/data-access', {
    coverageThreshold: {
      global: {
        statements: 81,
        branches: 61,
        functions: 77,
        lines: 83,
      },
    },
  });
