import { esbuildPlugin } from '@web/dev-server-esbuild';
export default {
  nodeResolve: {
    exportConditions: ['development'],
  },
  rootDir: '.',
  plugins: [esbuildPlugin({ ts: true })],
  nodeResolve: true,
  preserveSymlinks: true,
  testFramework: {
    type: 'jest',
  },
  groups: [
    {
      name: 'app1',
      files: 'libs/shared/hvac/standards/data-access/src/**/dummy.spec.ts',
      plugins: [esbuildPlugin({ ts: true }),],
    },
  ],
};
