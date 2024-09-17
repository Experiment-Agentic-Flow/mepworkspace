import jestConfigBuilder from '../../../../../jest.config-builder';

export default jestConfigBuilder('shared/estimating/graphical-takeoff-main/feature', {
  coverageThreshold: {
    global: {
      statements: 97,
      branches: 88,
      functions: 96,
      lines: 97,
    },
  },
});
