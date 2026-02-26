import jestConfigBuilder from '../../../../jest.config-builder.mts';

const config = jestConfigBuilder('livecount/models/feature', {
  coverageThreshold: {
    global: {
      statements: 97,
      branches: 93,
      functions: 96,
      lines: 96,
    },
  },
});

export default config;
