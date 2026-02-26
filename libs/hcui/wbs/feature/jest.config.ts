import jestConfigBuilder from '../../../../jest.config-builder.mts';

export default jestConfigBuilder('hcui/wbs/feature', {
  coverageThreshold: {
      global: {
        statements: 99,
        branches: 98,
        functions: 98,
        lines: 99,
      },
    }
});