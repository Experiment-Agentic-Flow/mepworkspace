import jestConfigBuilder from '../../jest.config-builder.mts';

export default jestConfigBuilder('fabui-design', {
  coverageThreshold: {
    global: {
      statements: 80,
      branches: 19,
      functions: 75,
      lines: 80,
    },
  },
});
