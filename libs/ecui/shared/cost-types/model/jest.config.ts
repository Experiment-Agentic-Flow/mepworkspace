import jestConfigBuilder from '../../../../../jest.config-builder';

export default jestConfigBuilder('ecui/shared/cost-types/model', {
    coverageThreshold: {
      global: {
        statements: 84,
        branches: 73,
        functions: 86,
        lines: 85,
      },
    },
  });
