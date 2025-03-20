import jestConfigBuilder from '../../../../../jest.config-builder';

export default jestConfigBuilder('shared/estimating/drawings/feature', {
  coverageThreshold: {
    global: {
      statements: 98,
      branches: 96,
      functions: 95,
      lines: 98,
    },
  },
});
