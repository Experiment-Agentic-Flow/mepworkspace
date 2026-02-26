import jestConfigBuilder from '../../../../jest.config-builder.mts';

const config = {
  ...jestConfigBuilder('vendorweb3d/request-license/data-access'),
  coverageThreshold: {
      global: {
        statements: 95,
        branches: 100,
        functions: 90,
        lines: 95,
      },
    }
};

export default config;
