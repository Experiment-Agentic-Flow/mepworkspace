import jestConfigBuilder from '../../../../jest.config-builder';

const config = {
  ...jestConfigBuilder('materials-gpt/home-page/data-access'),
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