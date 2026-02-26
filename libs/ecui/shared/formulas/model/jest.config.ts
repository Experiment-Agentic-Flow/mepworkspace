import jestConfigBuilder from '../../../../../jest.config-builder.mts';

export default jestConfigBuilder('ecui/shared/formulas/model', {
    coverageThreshold: {
      global: {
        statements: 91,
        branches: 83,
        functions: 90,
        lines: 91,
      },
    },
  });
