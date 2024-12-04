import jestConfigBuilder from '../../../../jest.config-builder';

const config = {
  ...jestConfigBuilder('sxmobile/requisitions/feature'),
  coverageThreshold: {
    global: {
      branches: 85,
      functions: 85,
      lines: 85,
      statements: 85,
    },
  },
};

export default config;
