export const getTsConfigSpec = (projectPath: string) => {
  return {
    extends: './tsconfig.json',
    compilerOptions: {
      outDir: `${'../'.repeat(projectPath.split('/').length)}dist/out-tsc`,
      types: ['jasmine', 'node'],
    },
    files: ['src/test.ts'],
    include: ['**/*.spec.ts', '**/*.d.ts'],
  };
};
