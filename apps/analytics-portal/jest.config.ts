import jestConfigBuilder from '../../jest.config-builder.mts';

export default jestConfigBuilder('analytics-portal', {
  coverageThreshold: {
    global: {
      statements: 89,
      branches: 78,
      functions: 78,
      lines: 89,
    },
  },
});
