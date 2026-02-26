import jestConfigBuilder from '../../../../../jest.config-builder.mts';

export default jestConfigBuilder('ecui/shared/work-breakdown-structures/data-access', {
  coverageThreshold: {
    global: {
      statements: 99,
      branches: 90,
      functions: 100,
      lines: 99,
    },
  },
});
