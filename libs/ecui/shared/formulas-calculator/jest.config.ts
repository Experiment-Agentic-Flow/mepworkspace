import jestConfigBuilder from '../../../../jest.config-builder';

export default jestConfigBuilder('ecui/shared/formulas-calculator', {
    coverageThreshold: {
      global: {
        statements: 95,
        branches: 95,
        functions: 95,
        lines: 95,
      },
    },
  });
  