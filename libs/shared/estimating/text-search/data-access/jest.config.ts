import jestConfigBuilder from '../../../../../jest.config-builder.mts';

export default jestConfigBuilder('shared/estimating/text-search/data-access', {
  coverageThreshold: {
    global: {
      statements: 93,
      branches: 85,
      functions: 90,
      lines: 92,
    },
  },
});
