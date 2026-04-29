import jestConfigBuilder from '../../../../../jest.config-builder.mts';

export default jestConfigBuilder('shared/estimating/graphical-takeoff/data-access', {
  coverageThreshold: {
    global: {
      statements: 90,
      branches: 81,
      functions: 90,
      lines: 90,
    },
  },
});
