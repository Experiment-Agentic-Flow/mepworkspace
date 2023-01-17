export const getTsConfigLib = (projectPath: string) => {
  return {
    extends: './tsconfig.json',
    compilerOptions: {
      outDir: `${'../'.repeat(projectPath.split('/').length)}dist/out-tsc`,
      target: 'es2015',
      declaration: true,
      declarationMap: true,
      inlineSources: true,
      types: [],
      lib: ['dom', 'es2018'],
    },
    angularCompilerOptions: {
      skipTemplateCodegen: true,
      strictMetadataEmit: true,
      enableResourceInlining: true,
    },
    exclude: ['src/test.ts', '**/*.spec.ts'],
    include: ['**/*.ts'],
  };
};
