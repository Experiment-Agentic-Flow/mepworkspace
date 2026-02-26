import jestConfigBuilder from '../../../jest.config-builder.mts';

export default jestConfigBuilder('ecui/utils-common-model', {
    coverageThreshold: {
      global: {
        statements: 92,
        branches: 82,
        functions: 80,
        lines: 95,
      },
    }
  });
  