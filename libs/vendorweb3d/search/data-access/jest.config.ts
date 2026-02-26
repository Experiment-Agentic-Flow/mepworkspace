import jestConfigBuilder from '../../../../jest.config-builder.mts';

const config = {
  ...jestConfigBuilder('vendorweb3d/search/data-access'),
  coverageThreshold: {
      global: {
        statements: 99,
        branches: 100,
        functions: 98,
        lines: 100,
      },
    }
};

export default config;