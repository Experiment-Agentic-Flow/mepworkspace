import jestConfigBuilder from '../../../../../jest.config-builder.mts';
export default jestConfigBuilder('fabui/shared/common/ui', {
  coverageThreshold: {
    global: {
      statements: 80,
      branches: 80,
      functions: 80,
      lines: 80,
    },
  },
});
