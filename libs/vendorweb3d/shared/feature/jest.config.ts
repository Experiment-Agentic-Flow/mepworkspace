import jestConfigBuilder from '../../../../jest.config-builder';

const config = {
  ...jestConfigBuilder('vendorweb3d/shared/feature'),
  coverageThreshold: {
    global: {
      branches: 95,
      functions: 100,
      lines: 95,
      statements: 95,
    },
  },
};

export default config;
