import jestConfigBuilder from '../../../../../jest.config-builder.mts'

export default jestConfigBuilder('hcui/takeoff/hvac/data-access', {
  coverageThreshold: {
    global: {
      branches: 100,
      functions: 100,
      lines: 100,
      statements: 100,
    },
  },
});