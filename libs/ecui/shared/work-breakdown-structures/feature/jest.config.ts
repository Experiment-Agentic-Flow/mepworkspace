import jestConfigBuilder from '../../../../../jest.config-builder';

export default jestConfigBuilder('ecui/shared/work-breakdown-structures/feature', {
    coverageThreshold: {
      global: {
        statements: 90,
        branches: 79,
        functions: 88,
        lines: 90,
      },
    },
  });
