import jestConfigBuilder from '../../../../jest.config-builder.mts';

const config = {
  ...jestConfigBuilder('vendorweb3d/shared/feature'),
  coverageThreshold: {
    global: {
      statements: 98,
      branches: 90,
      functions: 98,
      lines: 98,
    },
  },
};

export default config;
