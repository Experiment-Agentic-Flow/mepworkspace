import { pathsToModuleNameMapper } from 'ts-jest';
import baseConfig from './jest.config';
const { compilerOptions } = require('./tsconfig.base.json');
import * as fs from 'fs';

export default (path: string, override = {}) => {
  // determine route path relative to library. It adds "../" for each directory it needs to go back
  const dirCount = [...path].reduce((acc, x) => (x === '/' ? acc + 1 : acc), 0); // counts the / in the path
  let dirPrefix = '<rootDir>/../../';

  for (let i = 0; i < dirCount; i++) {
    dirPrefix += '../';
  }

  // check if provided path is valid
  // we are expecting a path inside libs/apps folders
  let folder: 'libs' | 'apps';
  if (fs.existsSync(`libs/${path}`)) {
    folder = 'libs';
  } else if (fs.existsSync(`apps/${path}`)) {
    folder = 'apps';
  } else {
    throw new Error(`jestConfigBuilder argument path is invalid: "${path}".`);
  }

  //@ts-ignore
  const displayName: string = path.replaceAll('/', '-');
  const outputDir = `${dirPrefix}testreports/${displayName}`;
  const jestJunitPath = '<rootDir>../../';

  const config = {
    ...baseConfig,
    displayName,
    setupFilesAfterEnv: ['<rootDir>/src/test.ts'],
    moduleNameMapper: pathsToModuleNameMapper(compilerOptions.paths, { prefix: `${dirPrefix}` }),
    coverageDirectory: `${outputDir}/coverage`,
    reporters: [
      'default',
      [
        'jest-html-reporter',
        {
          pageTitle: 'Test Report',
          includeFailureMsg: true,
          includeSuiteFailure: true,
          outputPath: `${outputDir}/${displayName}.html`,
        },
      ],
      [
        'jest-junit',
        {
          suiteName: 'Jest tests',
          uniqueOutputName: false,
          classNameTemplate: '{classname}-{title}',
          titleTemplate: '{classname}-{title}',
          outputDirectory: `${jestJunitPath}testreports/${displayName}`,
          outputName: `${displayName}.xml`,
        },
      ],
    ],
    globals: {
      'ts-jest': {
        tsconfig: `${folder}/${path}/tsconfig.spec.json`,
        isolatedModules: true,
      },
    },
    ...override,
  };

  return config;
};
