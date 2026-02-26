import jestConfigBuilder from '../../../../jest.config-builder.mts';

const config = {
  ...jestConfigBuilder('vendorweb3d/homepage/data-access'),
  coverageThreshold: {
      global: {
        statements: 97,
        branches: 100,
        functions: 94,
        lines: 97,
      },
    }
};

export default config;