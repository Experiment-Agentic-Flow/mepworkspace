import jestConfigBuilder from '../../../../../jest.config-builder.mts';

export default jestConfigBuilder('ecui/shared/projects/data-access', {
    coverageThreshold: {
      global: {
        statements: 99,
        branches: 19,
        functions: 98,
        lines: 99,
      },
    },
  });
