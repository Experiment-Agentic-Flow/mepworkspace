import jestConfigBuilder from '../../../../../jest.config-builder.mts';

export default jestConfigBuilder('hcui/takeoff/orchestrator/util', {
  coverageThreshold: {
      global: {
        statements: 100,
        branches: 100,
        functions: 100,
        lines: 100,
      },
    }
});
