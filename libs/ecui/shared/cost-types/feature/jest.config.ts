import jestConfigBuilder from '../../../../../jest.config-builder';

export default jestConfigBuilder('ecui/shared/cost-types/feature', {
    coverageThreshold: {
      global: {
        statements: 93,
        branches: 79,
        functions: 92,
        lines: 93,
      },
    },
  });
