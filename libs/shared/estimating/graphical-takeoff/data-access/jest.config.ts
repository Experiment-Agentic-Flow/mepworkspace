import jestConfigBuilder from '../../../../../jest.config-builder';

export default jestConfigBuilder('shared/estimating/graphical-takeoff/data-access', {
  coverageThreshold: {
    global: {
      statements: 89,
      branches: 85,
      functions: 89,
      lines: 89,
    },
  },
});
