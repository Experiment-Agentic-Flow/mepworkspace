import jestConfigBuilder from '../../../../../../jest.config-builder.mts';

export default jestConfigBuilder('shared/estimating/content-provider/trimble-library/feature', {
  coverageThreshold: {
    global: {
      statements: 100,
      branches: 19,
      functions: 100,
      lines: 100,
    },
  },
});
