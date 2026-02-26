import jestConfigBuilder from '../../../../jest.config-builder.mts';

const config = {
  ...jestConfigBuilder('vendorweb3d/manufacturers/data-access'),
  coverageThreshold: {
    global: {
      branches: 100,
      functions: 95,
      lines: 95,
      statements: 95,
    },
  },
};

export default config;
