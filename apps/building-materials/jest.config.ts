/* eslint-disable */
import jestConfigBuilder from '../../jest.config-builder.mts';

const config = {
  ...jestConfigBuilder('building-materials'),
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
