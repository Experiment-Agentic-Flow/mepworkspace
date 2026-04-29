import jestConfigBuilder from '../../../../jest.config-builder.mts';

export default jestConfigBuilder('hcui/wbs/data-access', {
  coverageThreshold: {
    global: {
      statements: 100,
      branches: 99,
      functions: 100,
      lines: 100,
    },
  },
});
