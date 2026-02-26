import jestConfigBuilder from '../../../../../jest.config-builder.mts';

export default jestConfigBuilder('ecui/shared/formulas-calculator/feature', {
    coverageThreshold: {
      global: {
        statements: 98,
        branches: 94,
        functions: 96,
        lines: 98,
      },
    }
  });
  