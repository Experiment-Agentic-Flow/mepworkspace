import jestConfigBuilder from '../../../../jest.config-builder';

export default jestConfigBuilder('livecount/quantity-takeoff/feature', {
  coverageThreshold: {
    global: {
      statements: 99,
      branches: 94,
      functions: 98,
      lines: 99,
    },
  },
});
