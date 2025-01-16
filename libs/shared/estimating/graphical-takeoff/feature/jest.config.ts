import jestConfigBuilder from '../../../../../jest.config-builder';

export default jestConfigBuilder('shared/estimating/graphical-takeoff/feature', {
  coverageThreshold: {
    global: {
      statements: 98,
      branches: 95,
      functions: 98,
      lines: 98,
    },
  },
});
