import jestConfigBuilder from '../../../../jest.config-builder';

export default jestConfigBuilder('shared/legacy/logger', {
  coverageThreshold: {
    global: {
      statements: 79,
      branches: 60,
      functions: 67,
      lines: 76
    },
  },
});
