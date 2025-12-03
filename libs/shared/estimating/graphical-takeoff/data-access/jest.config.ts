import jestConfigBuilder from '../../../../../jest.config-builder';

export default jestConfigBuilder('shared/estimating/graphical-takeoff/data-access', {
  coverageThreshold: {
    global: {
      statements: 92,
      branches: 86,
      functions: 92,
      lines: 92,
    },
  },
});
