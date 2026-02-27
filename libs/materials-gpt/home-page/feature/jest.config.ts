import jestConfigBuilder from '../../../../jest.config-builder.mts';

const config = {
  ...jestConfigBuilder('materials-gpt/home-page/feature'),
  coverageThreshold: {
    global: {
      statements: 100,
      branches: 90,
      functions: 100,
      lines: 100,
    },
  },
};

export default config;
