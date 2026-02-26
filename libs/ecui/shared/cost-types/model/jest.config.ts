import jestConfigBuilder from '../../../../../jest.config-builder.mts';

export default jestConfigBuilder('ecui/shared/cost-types/model', {
  coverageThreshold: {
    global: {
      statements: 96,
      branches: 75,
      functions: 100,
      lines: 96,
    },
  },
});
