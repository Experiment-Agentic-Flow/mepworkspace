import jestConfigBuilder from '../../../../jest.config-builder.mts';

export default jestConfigBuilder('shared/application-settings/data-access', {
  coverageThreshold: {
    global: {
      statements: 100,
      branches: 92,
      functions: 100,
      lines: 100,
    },
  },
});
