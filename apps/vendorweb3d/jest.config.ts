/* eslint-disable */
import jestConfigBuilder from '../../jest.config-builder.mts';

const config = {
  ...jestConfigBuilder('vendorweb3d'),
  coverageThreshold: {
    global: {
      statements: 96,
      branches: 90.9,
      functions: 88,
      lines: 96,
    },
  },
};

export default config;
