import jestConfigBuilder from '../../../../jest.config-builder';

export default jestConfigBuilder('livecount/quantity-takeoff/feature', {
  coverageThreshold: {
    global: {
      statements: 98,
      branches: 95,
      functions: 96,
      lines: 98,
    },
  },
});
