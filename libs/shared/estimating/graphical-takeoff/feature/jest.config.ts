import jestConfigBuilder from '../../../../../jest.config-builder';

export default jestConfigBuilder('shared/estimating/graphical-takeoff/feature', {
  coverageThreshold: {
    global: {
      statements: 97,
      branches: 95,
      functions: 97,
      lines: 97,
    },
  },
});
