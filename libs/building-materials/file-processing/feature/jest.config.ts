import jestConfigBuilder from '../../../../jest.config-builder';

const config = {
  ...jestConfigBuilder('building-materials/file-processing/feature'),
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
