import jestConfigBuilder from '../../../../jest.config-builder.mts';

export default jestConfigBuilder('shared/legacy/utils-common', {
  coverageThreshold: {
      global: {
        statements: 97,
        branches: 96,
        functions: 96,
        lines: 97,
      },
    }
});
