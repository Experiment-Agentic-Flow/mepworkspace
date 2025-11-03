import jestConfigBuilder from '../../../../jest.config-builder';

const config = {
  ...jestConfigBuilder('admin-assist-portal/distributor-branches/feature'),
  coverageThreshold: {
    global: {
      branches: 100,
      functions: 100,
      lines: 100,
      statements: 100,
    },
  },
};

export default config;