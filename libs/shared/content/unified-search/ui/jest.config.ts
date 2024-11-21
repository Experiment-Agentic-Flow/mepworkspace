import jestConfigBuilder from '../../../../../jest.config-builder';

export default jestConfigBuilder('shared/content/unified-search/feature', {
  coverageThreshold: {
    global: {
      statements: 100,
      branches: 100,
      functions: 98,
      lines: 100,
    },
  },
});
