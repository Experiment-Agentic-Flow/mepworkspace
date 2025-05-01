import jestConfigBuilder from '../../../../../jest.config-builder';

export default jestConfigBuilder('hcui/takeoff/estimate-assemblies/feature', {
  coverageThreshold: {
    global: {
      statements: 100,
      branches: 100,
      functions: 100,
      lines: 100,
    },
  },
});
