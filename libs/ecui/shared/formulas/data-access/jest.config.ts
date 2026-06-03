import jestConfigBuilder from '../../../../../jest.config-builder.mts';

export default jestConfigBuilder('ecui/shared/formulas/data-access', {
  coverageThreshold: {
    global: {
      statements: 90,
      branches: 74,
      functions: 88,
      lines: 90,
    },
  },
});
