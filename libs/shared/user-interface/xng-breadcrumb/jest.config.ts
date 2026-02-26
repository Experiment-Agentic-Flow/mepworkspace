import jestConfigBuilder from '../../../../jest.config-builder.mts';

export default jestConfigBuilder('shared/user-interface/xng-breadcrumb', {
  coverageThreshold: {
      global: {
        statements: 43,
        branches: 17,
        functions: 33,
        lines: 42,
      },
    }
});
