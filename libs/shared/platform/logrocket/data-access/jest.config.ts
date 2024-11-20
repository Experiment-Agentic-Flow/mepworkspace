import jestConfigBuilder from '../../../../../jest.config-builder';

export default jestConfigBuilder('shared/platform/logrocket/data-access', {
  coverageThreshold: {
    global: {
      statements: 93,
      branches: 90,
      functions: 85,
      lines: 93,
    },
  },
});
