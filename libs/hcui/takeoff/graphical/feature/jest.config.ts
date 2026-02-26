import jestConfigBuilder from '../../../../../jest.config-builder.mts';

export default jestConfigBuilder('hcui/takeoff/graphical/feature', {
  coverageThreshold: {
    global: {
      statements: 96,
      branches: 91,
      functions: 100,
      lines: 96,
    },
  },
});