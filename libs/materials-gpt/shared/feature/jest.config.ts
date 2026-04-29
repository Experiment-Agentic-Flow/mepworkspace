import jestConfigBuilder from '../../../../jest.config-builder.mts';

const config = {
  ...jestConfigBuilder('materials-gpt/shared/feature'),
  coverageThreshold: {
    global: {
      statements: 100,
      branches: 75,
      functions: 100,
      lines: 100,
    },
  },
};

export default config;
