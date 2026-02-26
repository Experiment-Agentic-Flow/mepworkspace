import jestConfigBuilder from '../../../../jest.config-builder.mts';

const config = {
  ...jestConfigBuilder('vendorweb3d/search/feature'),
  coverageThreshold: {
      global: {
        statements: 95,
        branches: 95,
        functions: 93,
        lines: 95,
      },
    }
};

export default config;
