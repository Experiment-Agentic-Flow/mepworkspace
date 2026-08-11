import jestConfigBuilder from '../../../../jest.config-builder.mts';

export default jestConfigBuilder('fabui/settings/sandbox', {
  transformIgnorePatterns: ['node_modules/(?!.*\\.mjs$|@trimble-oss|@jsverse|@preact)'],
});
