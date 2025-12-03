import jestConfigBuilder from '../../../../../jest.config-builder';

export default jestConfigBuilder('ecui/shared/units/feature', {
  coverageThreshold: {
    global: {
      statements: 90,
      branches: 84,
      functions: 88,
      lines: 90
    },
  },
});
