import jestConfigBuilder from '../../../../jest.config-builder.mts';

export default jestConfigBuilder('shared/user-interface/mep-snackbar', {
  coverageThreshold: {
    global: {
      statements: 95,
      branches: 95,
      functions: 95,
      lines: 95,
    },
  },
});
