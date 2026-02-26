import jestConfigBuilder from '../../../../../jest.config-builder.mts';

export default jestConfigBuilder('shared/estimating/graphical-takeoff/data-access', {
  coverageThreshold: {
    global: {
      statements: 92,
      branches: 85,
      functions: 92,
      lines: 92,
    },
  },
});
