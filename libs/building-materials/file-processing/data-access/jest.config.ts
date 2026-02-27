import jestConfigBuilder from '../../../../jest.config-builder.mts';

const config = {
  ...jestConfigBuilder('building-materials/file-processing/data-access'),
  coverageThreshold: {
    global: {
      branches: 19,
      functions: 90,
      lines: 90,
      statements: 90,
    },
  },
};

export default config;
