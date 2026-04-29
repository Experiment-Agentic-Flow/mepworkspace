import jestConfigBuilder from '../../../../../jest.config-builder.mts';

export default jestConfigBuilder('fabui/shared/settings/data-access', {
  coverageThreshold: {
    global: {
      statements: 90,
      branches: 90,
      functions: 90,
      lines: 90,
    },
  },
});
