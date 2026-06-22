/* eslint-disable */
import jestConfigBuilder from '../../jest.config-builder.mts';

const config = {
  ...jestConfigBuilder('building-materials', {
    transformIgnorePatterns: [
      'node_modules/(?!(.*\\.mjs$|.*\\.esm\\.js$|@preact/signals-core|devextreme|devextreme-angular|@jsverse|@trimble-oss))',
    ],
  }),
  coverageThreshold: {
    global: {
      statements: 99,
      branches: 100,
      functions: 100,
      lines: 100,
    },
  },
};

export default config;
