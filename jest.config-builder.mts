import * as fs from 'fs';
import * as path from 'path';
import { pathsToModuleNameMapper } from 'ts-jest';
import { fileURLToPath } from 'url';
import baseConfig from './jest.config.mts';
import tsConfigBase from './tsconfig.base.json' with { type: 'json' };

export default (projectPath: string, override = {}) => {
  // determine route path relative to library. It adds "../" for each directory it needs to go back
  const dirCount = [...projectPath].reduce((acc, x) => (x === '/' ? acc + 1 : acc), 0); // counts the / in the path
  let dirPrefix = '<rootDir>/../../';

  for (let i = 0; i < dirCount; i++) {
    dirPrefix += '../';
  }

  // check if provided path is valid
  // we are expecting a path inside libs/apps folders
  let folder: 'libs' | 'apps';
  const workspaceRoot = path.dirname(fileURLToPath(import.meta.url));
  if (fs.existsSync(path.join(workspaceRoot, 'libs', projectPath))) {
    folder = 'libs';
  } else if (fs.existsSync(path.join(workspaceRoot, 'apps', projectPath))) {
    folder = 'apps';
  } else {
    throw new Error(`jestConfigBuilder argument path is invalid: "${projectPath}".`);
  }

  //@ts-ignore
  const displayName: string = projectPath.replaceAll('/', '-');
  const outputDir = `${dirPrefix}testreports/${displayName}`;
  const jestJunitPath = '<rootDir>../../';

  const config = {
    ...baseConfig,
    displayName,
    setupFilesAfterEnv: ['<rootDir>/src/test.ts'],
    moduleNameMapper: {
      '^inferno$': 'inferno/dist/index.cjs.min.js',
      '^@hcworkspace/shared/estimating/graphical-takeoff/wasm$': `${dirPrefix}libs/shared/estimating/graphical-takeoff/wasm/mocks/sgto`,
      '(.+)\\worker.util$': '$1worker.util.mock.ts',
      ...pathsToModuleNameMapper(tsConfigBase.compilerOptions.paths, { prefix: `${dirPrefix}` }),
    } as Record<string, string>,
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
    transformIgnorePatterns: ['node_modules/(?!(.*\\.mjs$|.*\\.esm\\.js$|@preact/signals-core|devextreme|devextreme-angular|@jsverse))'],
    ...override,
  };

  return config;
};
