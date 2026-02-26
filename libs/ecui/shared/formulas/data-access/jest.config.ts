import jestConfigBuilder from '../../../../../jest.config-builder.mts';

export default jestConfigBuilder('ecui/shared/formulas/data-access', {
    coverageThreshold: {
      global: {
        statements: 91,
        branches: 80,
        functions: 89,
        lines: 91,
      },
    }
  });
