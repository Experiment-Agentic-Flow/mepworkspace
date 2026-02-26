import jestConfigBuilder from '../../jest.config-builder.mts';

const config = jestConfigBuilder('livecount', {
  coverageThreshold: {
      global: {
        statements: 98,
        branches: 93,
        functions: 96,
        lines: 98,
      },
    }
});

export default config;
