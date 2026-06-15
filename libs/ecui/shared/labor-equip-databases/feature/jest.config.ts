import jestConfigBuilder from '../../../../../jest.config-builder.mts';

export default jestConfigBuilder('ecui/shared/labor-equip-databases/feature', {
  coverageThreshold: {
    global: {
      statements: 84,
      branches: 66,
      functions: 83,
      lines: 84,
    },
  },
});
