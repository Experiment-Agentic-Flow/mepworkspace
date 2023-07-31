export const getProjectJson = (projectName: string, projectPath: string, projectTags: string[]) => {
  return {
    name: projectName,
    projectType: 'library',
    sourceRoot: `${projectPath}/src`,
    prefix: 'mep',
    targets: {
      lint: {
        executor: '@angular-eslint/builder:lint',
        options: {
          lintFilePatterns: [`${projectPath}/**/*.ts`, `${projectPath}/**/*.html`],
        },
      },
      test: {
        executor: '@angular-devkit/build-angular:karma',
        options: {
          main: `${projectPath}/src/test.ts`,
          tsConfig: `${projectPath}/tsconfig.spec.json`,
          karmaConfig: `${projectPath}/karma.conf.js`,
        },
        outputs: [`testreports/${projectName}`],
      },
    },
    generators: {
      '@schematics/angular:component': {
        style: 'scss',
      },
    },
    tags: projectTags,
  };
};
