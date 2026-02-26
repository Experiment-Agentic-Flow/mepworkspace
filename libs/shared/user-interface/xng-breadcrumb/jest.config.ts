import jestConfigBuilder from '../../../../jest.config-builder.mts';

export default jestConfigBuilder('shared/user-interface/xng-breadcrumb', {
  coverageThreshold: {
    global: {
      statements: 36,
      branches: 15,
      functions: 33,
      lines: 37,
    },
  },
});
