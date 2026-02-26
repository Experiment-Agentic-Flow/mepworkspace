import jestConfigBuilder from '../../../../jest.config-builder.mts';

const config = {
  ...jestConfigBuilder('vendorweb3d/manufacturers/data-access'),
  coverageThreshold: {
      global: {
        statements: 98,
        branches: 100,
        functions: 95,
        lines: 97,
      },
    }
};

export default config;
