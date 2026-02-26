import jestConfigBuilder from '../../../../../jest.config-builder.mts';

export default jestConfigBuilder('ecui/shared/formulas/data-access', {
    coverageThreshold: {
      global: {
        statements: 75,
        branches: 19,
        functions: 78,
        lines: 75,
      },
    },
  });
