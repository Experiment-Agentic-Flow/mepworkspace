import jestConfigBuilder from '../../../jest.config-builder.mts';

export default jestConfigBuilder('hangers/data-access', {
  coverageThreshold: {
    global: {
      statements: 85,
      branches: 19,
      functions: 85,
      lines: 85,
    },
  },
});