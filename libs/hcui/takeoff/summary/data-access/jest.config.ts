import jestConfigBuilder from '../../../../../jest.config-builder.mts';

export default jestConfigBuilder('hcui/takeoff/summary/data-access', {
  coverageThreshold: {
      global: {
        statements: 99,
        branches: 100,
        functions: 99,
        lines: 99,
      },
    }
});
