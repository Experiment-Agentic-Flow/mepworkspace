import jestConfigBuilder from '../../../../../jest.config-builder';

export default jestConfigBuilder('shared/estimating/graphical-takeoff-main/feature', {
  coverageThreshold: {
    global: {
      statements: 98,
      branches: 89,
      functions: 97,
      lines: 98,
    },
  },
});
