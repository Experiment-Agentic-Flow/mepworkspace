import jestConfigBuilder from '../../../../../jest.config-builder';

export default jestConfigBuilder('ecui/shared/formulas-calculator/feature', {
    coverageThreshold: {
      global: {
        statements: 99,
        branches: 95,
        functions: 96,
        lines: 99,
      },
    },
  });
  