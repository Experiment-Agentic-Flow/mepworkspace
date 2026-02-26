import jestConfigBuilder from '../../../../../jest.config-builder.mts';

export default jestConfigBuilder('shared/estimating/graphical-takeoff-main/feature', {
  coverageThreshold: {
    global: {
      statements: 97,
      branches: 19,
      functions: 96,
      lines: 97,
    },
  },
});
