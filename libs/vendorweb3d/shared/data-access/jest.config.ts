import jestConfigBuilder from '../../../../jest.config-builder.mts';

const config = {
  ...jestConfigBuilder('vendorweb3d/shared/data-access'),
  coverageThreshold: {
      global: {
        statements: 98,
        branches: 100,
        functions: 96,
        lines: 98,
      },
    }
};

export default config;
