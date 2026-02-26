import jestConfigBuilder from '../../../../../jest.config-builder.mts';

export default jestConfigBuilder('shared/platform/logrocket/data-access', {
  coverageThreshold: {
      global: {
        statements: 96,
        branches: 100,
        functions: 87,
        lines: 96,
      },
    }
});
