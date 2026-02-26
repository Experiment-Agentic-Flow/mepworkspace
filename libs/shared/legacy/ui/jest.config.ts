import jestConfigBuilder from '../../../../jest.config-builder.mts';

export default jestConfigBuilder('shared/legacy/ui', {
  coverageThreshold: {
      global: {
        statements: 98,
        branches: 98,
        functions: 96,
        lines: 98,
      },
    }
});
