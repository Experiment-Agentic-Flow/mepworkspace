import jestConfigBuilder from '../../../jest.config-builder.mts';

export default jestConfigBuilder('ecui/ui-common-model', {
    coverageThreshold: {
      global: {
        statements: 87,
        branches: 100,
        functions: 66,
        lines: 91,
      },
    },
  });
  