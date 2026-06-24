import jestConfigBuilder from '../../../../jest.config-builder.mts';

const baseConfig = jestConfigBuilder('ecui/graphical-takeoff/feature', {
  coverageThreshold: {
    global: {
      statements: 95,
      branches: 82,
      functions: 92,
      lines: 95,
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
    '^libs/(.*)$': '<rootDir>/../../../../libs/$1',
  },
};
