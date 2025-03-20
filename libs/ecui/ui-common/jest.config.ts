import jestConfigBuilder from '../../../jest.config-builder';

export default jestConfigBuilder('ecui/ui-common', {
    coverageThreshold: {
      global: {
        statements: 82,
        branches: 75,
        functions: 84,
        lines: 82,
      },
    },
  });