import jestConfigBuilder from '../../../../../jest.config-builder';

export default jestConfigBuilder('ecui/shared/formulas-calculator/data-access', {
  coverageThreshold: {
    global: {
      statements: 97,
      branches: 92,
      functions: 100,
      lines: 98,
    },
  },
});
