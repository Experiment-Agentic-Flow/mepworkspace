import jestConfigBuilder from '../../../../jest.config-builder';

export default jestConfigBuilder('livecount/quantity-takeoff/feature', {
  coverageThreshold: {
    global: {
      statements: 99,
      branches: 99,
      functions: 99,
      lines: 99,
    },
  },
});
