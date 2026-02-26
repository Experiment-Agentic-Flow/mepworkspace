import jestConfigBuilder from '../../../../../jest.config-builder.mts';

export default jestConfigBuilder('shared/content/unified-search/ui', {
  coverageThreshold: {
    global: {
      statements: 100,
      branches: 19,
      functions: 98,
      lines: 100,
    },
  },
});
