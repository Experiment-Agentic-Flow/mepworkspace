import jestConfigBuilder from '../../../../../jest.config-builder';

export default jestConfigBuilder('ecui/shared/formulas-calculator/model', {
  coverageThreshold: {
    global: {
      statements: 80,
      branches: 66,
      functions: 80,
      lines: 80,
    },
  },
});
