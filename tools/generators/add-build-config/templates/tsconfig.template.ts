export const getTsConfig = (projectPath: string) => {
  return {
    extends: `${'../'.repeat(projectPath.split('/').length)}tsconfig.base.json`,
    files: [],
    include: [],
    references: [
      {
        path: './tsconfig.lib.json',
      },
      {
        path: './tsconfig.spec.json',
      },
    ],
    compilerOptions: {
      target: 'es2020',
    },
  };
};
