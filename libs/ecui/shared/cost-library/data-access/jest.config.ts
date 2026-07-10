import jestConfigBuilder from '../../../../../jest.config-builder.mts';

export default jestConfigBuilder('ecui/shared/cost-library/data-access', {
  coverageThreshold: {
    global: {
      statements: 87,
      branches: 71,
      functions: 82,
      lines: 88,
    },
  },
});
