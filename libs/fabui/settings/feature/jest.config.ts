import jestConfigBuilder from '../../../../jest.config-builder.mts';

export default jestConfigBuilder('fabui/settings/feature', {
  coverageThreshold: {
    global: {
      statements: 80,
      branches: 80,
      functions: 80,
      lines: 80,
    },
  },
});
