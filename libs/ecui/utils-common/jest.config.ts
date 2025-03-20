import jestConfigBuilder from '../../../jest.config-builder';

export default jestConfigBuilder('ecui/utils-common', {
    coverageThreshold: {
      global: {
        statements: 85,
        branches: 80,
        functions: 80,
        lines: 85,
      },
    },
  });
  