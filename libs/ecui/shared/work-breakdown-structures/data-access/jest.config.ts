import jestConfigBuilder from '../../../../../jest.config-builder.mts';

export default jestConfigBuilder('ecui/shared/work-breakdown-structures/data-access', {
    coverageThreshold: {
      global: {
        statements: 94,
        branches: 19,
        functions: 95,
        lines: 94,
      },
    },
  });
