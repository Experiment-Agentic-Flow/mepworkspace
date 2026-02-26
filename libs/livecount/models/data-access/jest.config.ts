import jestConfigBuilder from '../../../../jest.config-builder.mts';

export default jestConfigBuilder('livecount/models/data-access', {
  coverageThreshold: {
    global: {
      statements: 100,
      branches: 96,
      functions: 100,
      lines: 100,
    },
  },
});
