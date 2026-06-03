import jestConfigBuilder from '../../../../jest.config-builder.mts';

export default jestConfigBuilder('hcui/content-providers/feature', {
  coverageThreshold: {
    global: {
      statements: 98,
      branches: 93,
      functions: 98,
      lines: 98,
    },
  },
});
