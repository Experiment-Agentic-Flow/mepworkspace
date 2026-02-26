import jestConfigBuilder from '../../../../jest.config-builder.mts';

export default jestConfigBuilder('shared/legacy/ui', {
  coverageThreshold: {
    global: {
      statements: 96,
      branches: 89,
      functions: 96,
      lines: 96,
    },
  },
});
