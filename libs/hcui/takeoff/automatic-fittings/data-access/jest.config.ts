import jestConfigBuilder from '../../../../../jest.config-builder.mts';

export default jestConfigBuilder('hcui/takeoff/automatic-fittings/data-access', {
  coverageThreshold: {
      global: {
        statements: 98,
        branches: 92,
        functions: 100,
        lines: 98,
      },
    }
});
