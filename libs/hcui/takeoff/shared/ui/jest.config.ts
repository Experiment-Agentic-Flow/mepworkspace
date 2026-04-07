import jestConfigBuilder from '../../../../../jest.config-builder.mts';

export default jestConfigBuilder('hcui/takeoff/shared/ui', {
  coverageThreshold: {
    global: {
      statements: 100,
      branches: 96,
      functions: 100,
      lines: 100,
    },
  },
});
