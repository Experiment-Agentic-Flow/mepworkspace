import jestConfigBuilder from '../../../../../jest.config-builder.mts';

export default jestConfigBuilder('ecui/shared/assemblies-formula-calculator/feature', {
  coverageThreshold: {
    global: {
      statements: 98,
      branches: 87,
      functions: 93,
      lines: 98,
    },
  },
});
