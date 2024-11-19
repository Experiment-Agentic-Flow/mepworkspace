import jestConfigBuilder from '../../../../../jest.config-builder';

export default jestConfigBuilder('shared/application/error/feature', {
  coverageThreshold: {
    global: {
      statements: 93,
      branches: 100,
      functions: 75,
      lines: 100,
    }
  },
});
