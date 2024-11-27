import jestConfigBuilder from '../../../../jest.config-builder';

export default jestConfigBuilder('shared/application-settings/data-access', {
  coverageThreshold: {
    global: {
      statements: 97,
      branches: 89,
      functions: 100,
      lines: 97,
    },
  },
});
