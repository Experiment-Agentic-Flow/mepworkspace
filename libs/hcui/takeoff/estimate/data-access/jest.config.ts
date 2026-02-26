import jestConfigBuilder from '../../../../../jest.config-builder.mts';

export default jestConfigBuilder('hcui/takeoff/estimate/data-access', {
  coverageThreshold: {
      global: {
        statements: 99,
        branches: 99,
        functions: 98,
        lines: 99,
      },
    }
});
