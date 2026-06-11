import jestConfigBuilder from '../../../../../jest.config-builder.mts';

export default jestConfigBuilder('ecui/shared/work-breakdown-structures/data-access', {
  coverageThreshold: {
    global: {
      statements: 62,
      branches: 46,
      functions: 58,
      lines: 64,
    },
  },
});
