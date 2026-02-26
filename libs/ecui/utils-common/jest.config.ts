import jestConfigBuilder from '../../../jest.config-builder.mts';

export default jestConfigBuilder('ecui/utils-common', {
    coverageThreshold: {
      global: {
        statements: 87,
        branches: 83,
        functions: 81,
        lines: 87,
      },
    },
  });
  