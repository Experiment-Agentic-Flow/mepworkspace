import jestConfigBuilder from '../../../../jest.config-builder';

const config = {
  ...jestConfigBuilder('vendorweb3d/search/feature'),
  coverageThreshold: {
    global: {
      statements: 85,
      branches: 84,
      functions: 85,
      lines: 85,
    },
  },
};

export default config;
