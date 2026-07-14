import jestConfigBuilder from '../../../../../jest.config-builder.mts';
export default jestConfigBuilder('fabui/shared/common/ui', {
  transformIgnorePatterns: ['node_modules/(?!.*\\.mjs$|@preact|@jsverse)'],
  coverageThreshold: {
    global: {
      statements: 85,
      branches: 85,
      functions: 85,
      lines: 85,
    },
  },
});
