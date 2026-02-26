import jestConfigBuilder from '../../../../jest.config-builder.mts';

const config = jestConfigBuilder('livecount/models/feature', {
  coverageThreshold: {
      global: {
        statements: 98,
        branches: 96,
        functions: 96,
        lines: 99,
      },
    }
});

export default config;
