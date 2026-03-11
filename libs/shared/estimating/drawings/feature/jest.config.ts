import jestConfigBuilder from '../../../../../jest.config-builder.mts';

export default jestConfigBuilder('shared/estimating/drawings/feature', {
  coverageThreshold: {
    global: {
      statements: 98,
      branches: 91,
      functions: 96,
      lines: 98,
    },
  },
});
