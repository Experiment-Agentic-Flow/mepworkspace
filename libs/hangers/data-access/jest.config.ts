import jestConfigBuilder from '../../../jest.config-builder';

export default jestConfigBuilder('hangers', {
  coverageThreshold: {
    global: {
      statements: 97,
      branches: 95,
      functions: 96,
      lines: 98,
    },
  },
});