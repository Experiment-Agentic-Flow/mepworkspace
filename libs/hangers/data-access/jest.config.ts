import jestConfigBuilder from '../../../jest.config-builder';

export default jestConfigBuilder('hangers/data-access', {
  coverageThreshold: {
    global: {
      statements: 85,
      branches: 85,
      functions: 85,
      lines: 85,
    },
  },
});