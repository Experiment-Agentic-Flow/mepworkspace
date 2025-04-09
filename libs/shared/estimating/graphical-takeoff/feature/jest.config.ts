import jestConfigBuilder from '../../../../../jest.config-builder';

export default jestConfigBuilder('shared/estimating/graphical-takeoff/feature', {
  coverageThreshold: {
    global: {
      statements: 99,
      branches: 98,
      functions: 98,
      lines: 99,
    },
  },
});
