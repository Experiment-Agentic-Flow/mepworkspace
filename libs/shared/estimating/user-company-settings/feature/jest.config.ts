import jestConfigBuilder from '../../../../../jest.config-builder.mts';

export default jestConfigBuilder('shared/estimating/user-company-settings/feature', {
  coverageThreshold: {
    global: {
      statements: 99,
      branches: 19,
      functions: 100,
      lines: 99,
    },
  },
});
