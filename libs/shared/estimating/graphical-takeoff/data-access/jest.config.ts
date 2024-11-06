import jestConfigBuilder from '../../../../../jest.config-builder';


export default jestConfigBuilder('shared/estimating/graphical-takeoff/data-access', {
  coverageThreshold: {
    global: {
      statements: 89,
      branches: 85,
      functions: 90,
      lines: 89,
    },
  },
});
