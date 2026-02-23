/* eslint-disable */
import jestConfigBuilder from '../../jest.config-builder';

const config = {
  ...jestConfigBuilder('building-materials'),
  coverageThreshold: {
    global: {
      branches: 90,
      functions: 90,
      lines: 90,
      statements: 90,
    },
  },
};

export default config;
