import jestConfigBuilder from '../../jest.config-builder.mts';

const config = jestConfigBuilder('livecount', {
  coverageThreshold: {
    global: {
      statements: 97,
      branches: 19,
      functions: 95,
      lines: 98,
    },
  },
});

export default config;
