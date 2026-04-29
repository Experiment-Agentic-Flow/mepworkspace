import jestConfigBuilder from '../../../../../jest.config-builder.mts';

export default jestConfigBuilder('shared/estimating/grid-views/feature', {
  coverageThreshold: {
    global: {
      statements: 100,
      branches: 78,
      functions: 100,
      lines: 100,
    },
  },
});
