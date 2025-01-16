import jestConfigBuilder from '../../../../jest.config-builder';

export default jestConfigBuilder('livecount/quantity-takeoff/feature', {
  coverageThreshold: {
    global: {
      statements: 97,
      branches: 94,
      functions: 95,
      lines: 97,
    },
  }
});
