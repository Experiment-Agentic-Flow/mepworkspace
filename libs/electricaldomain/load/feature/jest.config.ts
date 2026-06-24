/* eslint-disable */
module.exports = {
  displayName: 'electricaldomain-load-feature',
  preset: '../../../../jest.preset.js',
  setupFilesAfterEnv: ['<rootDir>/src/test-setup.ts'],
  coverageDirectory: '../../../../coverage/libs/electricaldomain/load/feature',
  transform: {
    '^.+\\.(ts|mjs|js|html)$': [
      'jest-preset-angular',
      {
        tsconfig: '<rootDir>/tsconfig.spec.json',
        stringifyContentPathRegex: '\\.(html|svg)$',
      },
    ],
  },
  transformIgnorePatterns: ['node_modules/(?!(@angular|@ngneat|rxjs|@jsverse|.*\\.mjs$))'],
  snapshotSerializers: [
    'jest-preset-angular/build/serializers/no-ng-attributes',
    'jest-preset-angular/build/serializers/ng-snapshot',
    'jest-preset-angular/build/serializers/html-comment',
  ],
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/../../../../libs/$1',
    '^apps/(.*)$': '<rootDir>/../../../../apps/$1',
    '^libs/(.*)$': '<rootDir>/../../../../libs/$1',
    '^@hcworkspace/(.*)$': '<rootDir>/../../../../libs/$1/src/index.ts',
  },
};
