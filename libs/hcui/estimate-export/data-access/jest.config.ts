import jestConfigBuilder from '../../../../jest.config-builder.mts';

export default jestConfigBuilder('hcui/estimate-export/data-access', {
  coverageThreshold: {
    global: {
      functions: 92,
      statements: 96,
      branches: 19,
      lines: 96,
    },
  },
});
