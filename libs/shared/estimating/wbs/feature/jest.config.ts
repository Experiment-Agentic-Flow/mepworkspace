import jestConfigBuilder from '../../../../../jest.config-builder.mts';

export default jestConfigBuilder('shared/estimating/wbs/feature', {
  coverageThreshold: {
    global: {
      statements: 100,
      branches: 85,
      functions: 100,
      lines: 100,
    },
  },
});
