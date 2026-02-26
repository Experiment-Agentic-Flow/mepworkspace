import jestConfigBuilder from '../../../../../jest.config-builder.mts';

export default jestConfigBuilder('hcui/takeoff/orchestrator/util', {
  coverageThreshold: {
    global: {
      functions: 100,
      statements: 100,
      branches: 100,
      lines: 100,
    },
  },
});
