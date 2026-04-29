/* eslint-disable */
import jestConfigBuilder from '../../jest.config-builder.mts';

const config = {
  ...jestConfigBuilder('sxmobile'),
  coverageThreshold: {
    global: {
      statements: 100,
      branches: 91,
      functions: 100,
      lines: 100,
    },
  },
};

export default config;
