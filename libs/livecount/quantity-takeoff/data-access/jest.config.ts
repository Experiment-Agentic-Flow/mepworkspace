import jestConfigBuilder from '../../../../jest.config-builder.mts';

const config = jestConfigBuilder('livecount/quantity-takeoff/data-access', {
  coverageThreshold: {
      global: {
        statements: 97,
        branches: 92,
        functions: 96,
        lines: 97,
      },
    }
});

export default config;
