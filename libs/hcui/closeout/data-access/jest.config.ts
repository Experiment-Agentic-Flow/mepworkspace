import jestConfigBuilder from '../../../../jest.config-builder.mts';

export default jestConfigBuilder('hcui/closeout/data-access', {
  coverageThreshold: {
    global: {
      functions: 97,
      statements: 98,
      branches: 96,
      lines: 98,
    },
  },
});
