import jestConfigBuilder from '../../../../jest.config-builder';

export default jestConfigBuilder('ecui/shared/formulas-calculator', {
    coverageThreshold: {
      global: {
        statements: 60,
        branches: 60,
        functions: 60,
        lines: 60,
      },
    },
  });
  