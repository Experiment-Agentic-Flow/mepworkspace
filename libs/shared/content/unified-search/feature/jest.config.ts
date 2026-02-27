import jestConfigBuilder from '../../../../../jest.config-builder.mts';

export default jestConfigBuilder('shared/content/unified-search/feature', {
  coverageThreshold: {
    global: {
      statements: 100,
      branches: 99,
      functions: 100,
      lines: 100,
    },
  },
});
