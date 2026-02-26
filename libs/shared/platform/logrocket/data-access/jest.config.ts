import jestConfigBuilder from '../../../../../jest.config-builder.mts';

export default jestConfigBuilder('shared/platform/logrocket/data-access', {
  coverageThreshold: {
    global: {
      statements: 93,
      branches: 19,
      functions: 85,
      lines: 93,
    },
  },
});
