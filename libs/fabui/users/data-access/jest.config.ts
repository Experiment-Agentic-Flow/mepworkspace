import jestConfigBuilder from '../../../../jest.config-builder.mts';
export default jestConfigBuilder('fabui/users/data-access', {
  coverageThreshold: {
    global: {
      statements: 80,
      branches: 19,
      functions: 80,
      lines: 80,
    },
  },
});
