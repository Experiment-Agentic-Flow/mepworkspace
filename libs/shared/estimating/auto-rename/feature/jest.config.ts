import jestConfigBuilder from '../../../../../jest.config-builder.mts';

export default jestConfigBuilder('shared/estimating/auto-rename/feature', {
  coverageThreshold: {
    global: {
      statements: 100,
      branches: 93,
      functions: 100,
      lines: 100,
    },
  },
});
