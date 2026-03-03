import jestConfigBuilder from '../../../../jest.config-builder.mts';

const config = {
  ...jestConfigBuilder('sxmobile/shared/feature'),
  coverageThreshold: {
    global: {
      statements: 100,
      branches: 96,
      functions: 100,
      lines: 100,
    },
  },
};

export default config;
