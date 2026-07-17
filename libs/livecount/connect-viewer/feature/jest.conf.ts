import jestConfigBuilder from '../../../../jest.config-builder.mts';

export default jestConfigBuilder('livecount/connect-viewer/feature', {
  coverageThreshold: {
    global: {
      statements: 98,
      branches: 19,
      functions: 98,
      lines: 98,
    },
  },
});
