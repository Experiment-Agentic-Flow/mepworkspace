import jestConfigBuilder from '../../../../../jest.config-builder.mts';

export default jestConfigBuilder('ecui/shared/work-breakdown-structures/feature', {
    coverageThreshold: {
      global: {
        statements: 90,
        branches: 19,
        functions: 88,
        lines: 90,
      },
    },
  });
