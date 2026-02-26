import jestConfigBuilder from '../../../jest.config-builder.mts';

export default jestConfigBuilder('ecui/ui-common', {
    coverageThreshold: {
      global: {
        statements: 84,
        branches: 76,
        functions: 85,
        lines: 84,
      },
    }
  });