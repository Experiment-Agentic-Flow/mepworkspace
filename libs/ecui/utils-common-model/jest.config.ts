import jestConfigBuilder from '../../../jest.config-builder.mts';

export default jestConfigBuilder('ecui/utils-common-model', {
    coverageThreshold: {
      global: {
        statements: 73,
        branches: 71,
        functions: 55,
        lines: 75,
      },
    },
  });
  