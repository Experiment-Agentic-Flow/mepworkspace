import jestConfigBuilder from '../../../../../jest.config-builder.mts';

export default jestConfigBuilder('hcui/takeoff/summary/feature', {
  coverageThreshold: {
      global: {
        statements: 97,
        branches: 95,
        functions: 94,
        lines: 97,
      },
    }
});
