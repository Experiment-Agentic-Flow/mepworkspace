import jestConfigBuilder from '../../../../../jest.config-builder';

export default jestConfigBuilder('shared/estimating/graphical-takeoff/feature', {
  coverageThreshold: {
    global: {
      statements: 98,
      branches: 98,
      functions: 97,
      lines: 98,
    },
  },
});
