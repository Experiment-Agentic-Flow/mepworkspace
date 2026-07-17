import jestConfigBuilder from '../../../../jest.config-builder.mts';

export default jestConfigBuilder('fabui/home/feature', {
  coverageThreshold: {
    global: {
      statements: 80,
      branches: 80,
      functions: 80,
      lines: 80,
    },
  },
  transformIgnorePatterns: ['node_modules/(?!.*\\.mjs$|@trimble-oss|@jsverse|@preact|devextreme|devextreme-angular)'],
});
