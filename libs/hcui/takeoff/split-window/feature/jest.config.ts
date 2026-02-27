import jestConfigBuilder from '../../../../../jest.config-builder.mts';

export default jestConfigBuilder('hcui/takeoff/split-window/feature', {
  coverageThreshold: {
    global: {
      statements: 100,
      branches: 98,
      functions: 100,
      lines: 100,
    },
  },
});
