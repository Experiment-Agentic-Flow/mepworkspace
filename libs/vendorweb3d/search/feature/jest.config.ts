import jestConfigBuilder from '../../../../jest.config-builder';

const config = {
  ...jestConfigBuilder('vendorweb3d/search/feature'),
  coverageThreshold: {
    global: {
      statements: 95,
      branches: 95,
      functions: 95,
      lines: 95,
    },
  },
};

export default config;
