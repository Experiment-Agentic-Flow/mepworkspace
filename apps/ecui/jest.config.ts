import jestConfigBuilder from '../../jest.config-builder.mts';

const baseConfig = jestConfigBuilder('ecui', {
  coverageThreshold: {
    global: {
      statements: 93,
      branches: 80,
      functions: 92,
      lines: 94,
    },
  },
});

export default {
  ...baseConfig,
  // setupFiles runs before test files are loaded — needed to polyfill DOMMatrix
  // before pdfjs-dist (a transitive dependency) is evaluated.
  setupFiles: ['<rootDir>/src/setup-globals.ts'],
  moduleNameMapper: {
    ...baseConfig.moduleNameMapper,
    '^libs/(.*)$': '<rootDir>/../../libs/$1',
  },
};
