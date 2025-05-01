import jestConfigBuilder from '../../../../../../jest.config-builder';

export default jestConfigBuilder('shared/platform/projects/utilities/connect-folder-name-validator', {
  coverageThreshold: {
    global: {
      statements: 100,
      branches: 100,
      functions: 100,
      lines: 100,
    },
  },
});