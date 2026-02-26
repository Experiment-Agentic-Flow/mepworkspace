import jestConfigBuilder from '../../../../jest.config-builder.mts';

const config = {
  ...jestConfigBuilder('vendorweb3d/request-license/data-access'),
  coverageThreshold: {
    global: {
      branches: 100,
      functions: 90,
      lines: 95,
      statements: 95,
    },
  },
};

export default config;
