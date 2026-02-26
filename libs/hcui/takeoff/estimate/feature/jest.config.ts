import jestConfigBuilder from '../../../../../jest.config-builder.mts';

export default jestConfigBuilder('hcui/takeoff/estimate/feature', {
  coverageThreshold: {
      global: {
        statements: 98,
        branches: 95,
        functions: 95,
        lines: 98,
      },
    }
});
