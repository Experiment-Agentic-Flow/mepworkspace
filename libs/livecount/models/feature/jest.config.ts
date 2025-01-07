import jestConfigBuilder from '../../../../jest.config-builder';

export default jestConfigBuilder('livecount/models/feature', {
  coverageThreshold: {
    global: {
      statements: 97,
      branches: 93,
      functions: 96,
      lines: 96,
    },
  },
});
