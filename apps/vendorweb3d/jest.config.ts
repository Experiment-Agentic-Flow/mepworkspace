/* eslint-disable */
import jestConfigBuilder from '../../jest.config-builder.mts';

const config = {
  ...jestConfigBuilder('vendorweb3d'),
  coverageThreshold: {
    global: {
      branches: 19,
      functions: 85,
      lines: 85,
      statements: 85,
    },
  },
};

export default config;
