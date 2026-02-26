import jestConfigBuilder from '../../../../jest.config-builder.mts';

export default jestConfigBuilder('hcui/estimates/feature', {
  coverageThreshold: {
    global: {
      statements: 96,
      branches: 94,
      functions: 97,
      lines: 96
    },
  },
});
