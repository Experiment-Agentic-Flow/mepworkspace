import jestConfigBuilder from '../../../../../jest.config-builder.mts';

export default jestConfigBuilder('ecui/shared/cost-types/feature', {
  coverageThreshold: {
    global: {
      statements: 93,
      branches: 75,
      functions: 91,
      lines: 93,
    },
  },
});
