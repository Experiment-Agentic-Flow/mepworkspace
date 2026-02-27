import jestConfigBuilder from '../../../../../jest.config-builder.mts';

export default jestConfigBuilder('hcui/takeoff/assemblies/ui', {
  coverageThreshold: {
    global: {
      statements: 100,
      branches: 19,
      functions: 100,
      lines: 100,
    },
  },
});
