import jestConfigBuilder from '../../../../jest.config-builder.mts';

export default jestConfigBuilder('shared/legacy/ui', {
  coverageThreshold: {
    global: {
      statements: 96,
      branches: 19,
      functions: 96,
      lines: 96,
    },
  },
});
