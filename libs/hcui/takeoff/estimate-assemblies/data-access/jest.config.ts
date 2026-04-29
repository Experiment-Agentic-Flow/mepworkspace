import jestConfigBuilder from '../../../../../jest.config-builder.mts';

export default jestConfigBuilder('hcui/takeoff/estimate-assemblies/data-access', {
  coverageThreshold: {
    global: {
      statements: 100,
      branches: 96,
      functions: 100,
      lines: 100,
    },
  },
});
