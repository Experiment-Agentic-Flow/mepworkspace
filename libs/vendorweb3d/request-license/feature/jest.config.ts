import jestConfigBuilder from '../../../../jest.config-builder.mts';

const config = {
  ...jestConfigBuilder('vendorweb3d/request-license/feature'),
  coverageThreshold: {
    global: {
      statements: 100,
      branches: 84,
      functions: 100,
      lines: 100,
    },
  },
};

export default config;
