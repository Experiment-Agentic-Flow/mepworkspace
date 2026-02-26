import jestConfigBuilder from '../../../../jest.config-builder.mts';

export default jestConfigBuilder('hcui/wbs/data-access', {
  coverageThreshold: {
    global: {
      functions: 99,
      statements: 99,
      branches: 19,
      lines: 100,
    },
  },
});