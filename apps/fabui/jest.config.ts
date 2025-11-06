import jestConfigBuilder from '../../jest.config-builder';

export default jestConfigBuilder('fabui', {
  coverageThreshold: {
    global: {
      statements: 80,
      branches: 70,
      functions: 80,
      lines: 80,
    },
  },
});
