/* eslint-disable */
import jestConfigBuilder from '../../jest.config-builder.mts';

const config = {
  ...jestConfigBuilder('quick-adds-assistant'),
  coverageThreshold: {
    global: {
      statements: 100,
      branches: 92,
      functions: 100,
      lines: 100,
    },
  },
};

export default config;
