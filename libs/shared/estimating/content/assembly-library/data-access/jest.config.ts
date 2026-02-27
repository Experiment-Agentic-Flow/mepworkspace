import jestConfigBuilder from '../../../../../../jest.config-builder.mts';

export default jestConfigBuilder('shared/estimating/content/assembly-library/data-access', {
  coverageThreshold: {
    global: {
      statements: 100,
      branches: 97,
      functions: 100,
      lines: 100,
    },
  },
});
