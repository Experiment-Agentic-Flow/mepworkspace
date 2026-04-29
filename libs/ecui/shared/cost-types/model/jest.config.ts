import jestConfigBuilder from '../../../../../jest.config-builder.mts';

export default jestConfigBuilder('ecui/shared/cost-types/model', {
  coverageThreshold: {
    global: {
      statements: 89,
      branches: 70,
      functions: 100,
      lines: 89,
    },
  },
});
