import jestConfigBuilder from '../../../../../jest.config-builder';

export default jestConfigBuilder('shared/platform/project-files/data-access', {
  coverageThreshold: {
    global: {
      branches: 100,
      functions: 100,
      lines: 100,
      statements: 100,
    },
  },
});
