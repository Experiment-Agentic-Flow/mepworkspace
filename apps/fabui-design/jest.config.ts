import jestConfigBuilder from '../../jest.config-builder.mts';

export default jestConfigBuilder('fabui-design', {
  coverageThreshold: {
      global: {
        statements: 90,
        branches: 69,
        functions: 78,
        lines: 90,
      },
    }
});
