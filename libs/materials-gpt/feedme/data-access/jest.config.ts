import jestConfigBuilder from '../../../../jest.config-builder.mts';

const config = {
  ...jestConfigBuilder('materials-gpt/feedme/data-access'),
  coverageThreshold: {
    global: {
      statements: 100,
      branches: 97,
      functions: 100,
      lines: 100,
    },
  },
};

export default config;
