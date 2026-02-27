import jestConfigBuilder from '../../../../jest.config-builder.mts';

const config = {
  ...jestConfigBuilder('sxmobile/projects/feature'),
  coverageThreshold: {
    global: {
      statements: 100,
      branches: 89,
      functions: 100,
      lines: 100,
    },
  },
};

export default config;
