export default {
  //uncomment this line for debug mode
  //projects: getJestProjects(),
  preset: 'jest-preset-angular',
  automock: false,
  maxWorkers: 2,
  testMatch: ['**/+(*.)+(spec).+(ts)'],
  testPathIgnorePatterns: ['/node_modules/', '/apps/.*-e2e/'],
  collectCoverage: true,
  coverageReporters: ['html', 'lcovonly', 'clover', 'text-summary'],
  coverageThreshold: {
    global: {
      branches: 100,
      functions: 100,
      lines: 100,
      statements: 100,
    },
  },
  moduleDirectories: ['node_modules'],
};
